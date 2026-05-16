package handlers

import (
	"context"
	"net/http"
	"strings"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type AnalyticsHandler struct {
	svc          *services.AnalyticsService
	alertRepo    *repositories.PriceAlertRepository
	productSvc   *services.ProductService
	productRepo  *repositories.ProductRepository
	emailSvc     *services.EmailService
}

func NewAnalyticsHandler(svc *services.AnalyticsService, alertRepo *repositories.PriceAlertRepository, productSvc *services.ProductService, productRepo *repositories.ProductRepository, emailSvc *services.EmailService) *AnalyticsHandler {
	return &AnalyticsHandler{svc: svc, alertRepo: alertRepo, productSvc: productSvc, productRepo: productRepo, emailSvc: emailSvc}
}

func (h *AnalyticsHandler) TrackClick(c *gin.Context) {
	var req models.TrackClickRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ip := c.ClientIP()
	userAgent := c.Request.UserAgent()
	referer := c.Request.Referer()

	// Detached context so the goroutine survives after the handler returns.
	go h.svc.TrackClick(context.Background(), &req, ip, userAgent, referer)

	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *AnalyticsHandler) Subscribe(c *gin.Context) {
	var req models.SubscribeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	if err := h.svc.Subscribe(c.Request.Context(), email); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not save subscription, please try again"})
		return
	}

	// Send confirmation email (async, best-effort)
	if h.emailSvc != nil {
		go h.emailSvc.SendNewsletterConfirmation(email)
	}

	c.JSON(http.StatusOK, gin.H{"message": "subscribed successfully"})
}

func (h *AnalyticsHandler) SetPriceAlert(c *gin.Context) {
	var req models.PriceAlertRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	productID, err := primitive.ObjectIDFromHex(req.ProductID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product id"})
		return
	}

	// Resolve product slug/name so the user-facing alerts list can deep-link.
	// Failure here is non-fatal — alert is still created.
	var productSlug, productName string
	if h.productRepo != nil {
		if p, err := h.productRepo.GetByID(c.Request.Context(), productID); err == nil && p != nil {
			productSlug = p.Slug
			productName = p.Name
		}
	}

	alert := &models.PriceAlert{
		Email:       strings.ToLower(strings.TrimSpace(req.Email)),
		ProductID:   productID,
		ProductSlug: productSlug,
		ProductName: productName,
		TargetPrice: req.TargetPrice,
		Platform:    req.Platform,
		Triggered:   false,
		Active:      true,
		CreatedAt:   time.Now(),
	}

	if err := h.alertRepo.Create(c.Request.Context(), alert); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to set alert"})
		return
	}

	// Also subscribe email to newsletter (detached, best-effort)
	go h.svc.Subscribe(context.Background(), alert.Email)

	c.JSON(http.StatusCreated, gin.H{"message": "price alert set successfully", "data": alert})
}

// CheckPriceAlerts scans active alerts and triggers ones where current price <= target.
// Should be called via a scheduled job or admin cron.
func (h *AnalyticsHandler) CheckPriceAlerts(c *gin.Context) {
	ctx := c.Request.Context()
	alerts, err := h.alertRepo.ListActive(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list alerts"})
		return
	}

	triggered := 0
	for _, alert := range alerts {
		// Look up product by ID (not slug)
		if h.productRepo == nil {
			continue
		}
		product, err := h.productRepo.GetByID(ctx, alert.ProductID)
		if err != nil || product == nil {
			continue
		}
		// Record current prices to price history (every cron run).
		// Detached context so the writes survive even if the cron HTTP
		// request returns before they complete.
		if h.productRepo != nil {
			for _, aff := range product.Affiliates {
				if aff.Price > 0 {
					ph := models.PriceHistory{Price: aff.Price, Platform: aff.Platform, RecordedAt: time.Now()}
					pid := alert.ProductID
					go func(p models.PriceHistory) {
						_ = h.productRepo.AddPriceHistory(context.Background(), pid, p)
					}(ph)
				}
			}
		}
		for _, aff := range product.Affiliates {
			if alert.Platform != "" && aff.Platform != alert.Platform {
				continue
			}
			if aff.Price <= 0 {
				continue
			}
			// Trigger if no target price (any drop) or price at/below target
			if alert.TargetPrice <= 0 || aff.Price <= alert.TargetPrice {
				if err := h.alertRepo.MarkTriggered(ctx, alert.ID); err != nil {
					// Skip — don't email if we couldn't persist the trigger,
					// otherwise the user would get spammed every cron tick.
					break
				}
				triggered++
				// Send email notification (best-effort, detached).
				if h.emailSvc != nil {
					productURL := aff.AffiliateURL
					if productURL == "" {
						productURL = aff.OriginalURL
					}
					email := alert.Email
					name := product.Name
					platform := aff.Platform
					price := aff.Price
					target := alert.TargetPrice
					go func() {
						_ = h.emailSvc.SendPriceAlert(email, name, platform, price, target, productURL)
					}()
				}
				break
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"checked":   len(alerts),
		"triggered": triggered,
	})
}

// GetMyAlerts returns price alerts for a given email — public endpoint, email-gated
func (h *AnalyticsHandler) GetMyAlerts(c *gin.Context) {
	email := c.Query("email")
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "email is required"})
		return
	}
	alerts, err := h.alertRepo.GetByEmail(c.Request.Context(), email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch alerts"})
		return
	}
	if alerts == nil {
		alerts = []*models.PriceAlert{}
	}
	c.JSON(http.StatusOK, gin.H{"data": alerts, "total": len(alerts)})
}
