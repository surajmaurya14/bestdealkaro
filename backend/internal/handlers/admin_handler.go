package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type AdminHandler struct {
	productSvc   *services.ProductService
	categorySvc  *services.CategoryService
	affiliateSvc *services.AffiliateService
	seoPageSvc   *services.SEOPageService
	analyticsSvc *services.AnalyticsService
	alertRepo    *repositories.PriceAlertRepository
}

func NewAdminHandler(
	productSvc *services.ProductService,
	categorySvc *services.CategoryService,
	affiliateSvc *services.AffiliateService,
	seoPageSvc *services.SEOPageService,
	analyticsSvc *services.AnalyticsService,
	alertRepo ...*repositories.PriceAlertRepository,
) *AdminHandler {
	h := &AdminHandler{
		productSvc:   productSvc,
		categorySvc:  categorySvc,
		affiliateSvc: affiliateSvc,
		seoPageSvc:   seoPageSvc,
		analyticsSvc: analyticsSvc,
	}
	if len(alertRepo) > 0 {
		h.alertRepo = alertRepo[0]
	}
	return h
}

func (h *AdminHandler) Dashboard(c *gin.Context) {
	stats, err := h.analyticsSvc.GetDashboardStats(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get stats"})
		return
	}
	c.JSON(http.StatusOK, stats)
}

func (h *AdminHandler) ListProducts(c *gin.Context) {
	var filter models.ProductFilter
	c.ShouldBindQuery(&filter)
	products, total, err := h.productSvc.List(c.Request.Context(), filter, true)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	limit := filter.Limit
	if limit < 1 {
		limit = 20
	}
	page := filter.Page
	if page < 1 {
		page = 1
	}
	c.JSON(http.StatusOK, models.PaginatedResponse{
		Data:       products,
		Total:      total,
		Page:       page,
		Limit:      limit,
		TotalPages: int((total + int64(limit) - 1) / int64(limit)),
	})
}

// GetProduct returns a single product by ID (including inactive ones).
// Public /api/v1/products/:slug requires active=true, which is not useful
// for editing — so admin uses this endpoint instead.
func (h *AdminHandler) GetProduct(c *gin.Context) {
	product, err := h.productSvc.GetByID(c.Request.Context(), c.Param("id"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": product})
}

func (h *AdminHandler) CreateProduct(c *gin.Context) {
	var req models.CreateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	product, err := h.productSvc.Create(c.Request.Context(), &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": product})
}

func (h *AdminHandler) UpdateProduct(c *gin.Context) {
	var req models.CreateProductRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	product, err := h.productSvc.Update(c.Request.Context(), c.Param("id"), &req)
	if err != nil {
		msg := err.Error()
		// Surface slug collisions as a friendly 409.
		if strings.Contains(msg, "already in use") || strings.Contains(strings.ToLower(msg), "duplicate") {
			c.JSON(http.StatusConflict, gin.H{"error": msg})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": msg})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": product})
}

func (h *AdminHandler) DeleteProduct(c *gin.Context) {
	if err := h.productSvc.Delete(c.Request.Context(), c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *AdminHandler) ToggleProduct(c *gin.Context) {
	if err := h.productSvc.ToggleActive(c.Request.Context(), c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "toggled"})
}

func (h *AdminHandler) ToggleFeatured(c *gin.Context) {
	if err := h.productSvc.ToggleFeatured(c.Request.Context(), c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "toggled"})
}

func (h *AdminHandler) BulkImport(c *gin.Context) {
	var products []models.CreateProductRequest
	if err := c.ShouldBindJSON(&products); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var imported, failed int
	errors := make([]string, 0)
	for i, req := range products {
		if _, err := h.productSvc.Create(c.Request.Context(), &req); err != nil {
			failed++
			// Cap error array so a 10k-row import doesn't blow up the response.
			if len(errors) < 50 {
				name := req.Name
				if name == "" {
					name = "(unnamed)"
				}
				errors = append(errors, "row "+strconv.Itoa(i+1)+" \""+name+"\": "+err.Error())
			}
			continue
		}
		imported++
	}
	c.JSON(http.StatusOK, gin.H{
		"imported": imported,
		"failed":   failed,
		"errors":   errors,
		// Keep `created` as an alias so any older client still works.
		"created": imported,
	})
}

// Categories
func (h *AdminHandler) ListCategories(c *gin.Context) {
	cats, err := h.categorySvc.List(c.Request.Context(), false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": cats})
}

func (h *AdminHandler) CreateCategory(c *gin.Context) {
	var cat models.Category
	if err := c.ShouldBindJSON(&cat); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.categorySvc.Create(c.Request.Context(), &cat); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": cat})
}

func (h *AdminHandler) UpdateCategory(c *gin.Context) {
	var cat models.Category
	if err := c.ShouldBindJSON(&cat); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.categorySvc.Update(c.Request.Context(), c.Param("id"), &cat); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": cat})
}

func (h *AdminHandler) DeleteCategory(c *gin.Context) {
	if err := h.categorySvc.Delete(c.Request.Context(), c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

// SEO Pages
func (h *AdminHandler) ListSEOPages(c *gin.Context) {
	pages, err := h.seoPageSvc.List(c.Request.Context(), false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": pages})
}

func (h *AdminHandler) CreateSEOPage(c *gin.Context) {
	var page models.SEOPage
	if err := c.ShouldBindJSON(&page); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.seoPageSvc.Create(c.Request.Context(), &page); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": page})
}

func (h *AdminHandler) UpdateSEOPage(c *gin.Context) {
	var page models.SEOPage
	if err := c.ShouldBindJSON(&page); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.seoPageSvc.Update(c.Request.Context(), c.Param("id"), &page); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": page})
}

func (h *AdminHandler) DeleteSEOPage(c *gin.Context) {
	if err := h.seoPageSvc.Delete(c.Request.Context(), c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

// Analytics
func (h *AdminHandler) ClickAnalytics(c *gin.Context) {
	stats, err := h.analyticsSvc.GetDashboardStats(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"clicksByPlatform": stats.ClicksByPlatform,
		"topProducts":      stats.TopProducts,
		"totalClicks":      stats.TotalClicks,
	})
}

func (h *AdminHandler) ListSubscribers(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "100"))
	subs, total, err := h.analyticsSvc.ListSubscribers(c.Request.Context(), page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"data":  subs,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// helper
func parseObjID(id string) (primitive.ObjectID, error) {
	return primitive.ObjectIDFromHex(id)
}

func (h *AdminHandler) ListPriceAlerts(c *gin.Context) {
	if h.alertRepo == nil {
		c.JSON(http.StatusOK, gin.H{"data": []interface{}{}, "total": 0})
		return
	}
	alerts, err := h.alertRepo.ListAll(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list alerts"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": alerts, "total": len(alerts)})
}

func (h *AdminHandler) DeleteAlertsByEmail(c *gin.Context) {
	email := c.Query("email")
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "email is required"})
		return
	}
	if err := h.alertRepo.DeleteByEmail(c.Request.Context(), email); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete alerts"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "alerts deleted for " + email})
}
