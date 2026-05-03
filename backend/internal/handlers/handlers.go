package handlers

import (
	"net/http"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// ---- Category Handler ----

type CategoryHandler struct {
	svc *services.CategoryService
}

func NewCategoryHandler(svc *services.CategoryService) *CategoryHandler {
	return &CategoryHandler{svc: svc}
}

func (h *CategoryHandler) List(c *gin.Context) {
	cats, err := h.svc.List(c.Request.Context(), true)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch categories"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": cats})
}

func (h *CategoryHandler) GetBySlug(c *gin.Context) {
	cat, err := h.svc.GetBySlug(c.Request.Context(), c.Param("slug"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "category not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": cat})
}

// ---- Auth Handler ----

type AuthHandler struct {
	svc      *services.AuthService
	emailSvc *services.EmailService
	userRepo *repositories.UserRepository
}

func NewAuthHandler(svc *services.AuthService, emailSvc *services.EmailService, userRepo *repositories.UserRepository) *AuthHandler {
	return &AuthHandler{svc: svc, emailSvc: emailSvc, userRepo: userRepo}
}

// Me returns the current user's profile based on the JWT in the Authorization header.
// Mounted under the JWT-protected admin group OR a dedicated auth-protected group.
func (h *AuthHandler) Me(c *gin.Context) {
	idStr, _ := c.Get("userId")
	id, ok := idStr.(string)
	if !ok || id == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthenticated"})
		return
	}
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid user id"})
		return
	}
	user, err := h.userRepo.GetByID(c.Request.Context(), objID)
	if err != nil || user == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": user})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := h.svc.Login(c.Request.Context(), &req)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, resp)
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := h.svc.Register(c.Request.Context(), &req, "user")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Send welcome email (async, non-blocking)
	if h.emailSvc != nil && req.Name != "" && req.Email != "" {
		go h.emailSvc.SendWelcome(req.Email, req.Name)
	}

	c.JSON(http.StatusCreated, resp)
}

// ---- Affiliate Handler ----

type AffiliateHandler struct {
	affiliateSvc *services.AffiliateService
	productSvc   *services.ProductService
}

func NewAffiliateHandler(affiliateSvc *services.AffiliateService, productSvc *services.ProductService) *AffiliateHandler {
	return &AffiliateHandler{affiliateSvc: affiliateSvc, productSvc: productSvc}
}

func (h *AffiliateHandler) ConvertURL(c *gin.Context) {
	var req models.ConvertURLRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := h.affiliateSvc.ConvertToAffiliate(req.URL)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": result})
}

// ---- Search Suggestions ----
func SearchSuggestions(productSvc *services.ProductService, categorySvc *services.CategoryService) gin.HandlerFunc {
	return func(c *gin.Context) {
		q := c.Query("q")
		if len(q) < 2 {
			c.JSON(http.StatusOK, gin.H{"data": []interface{}{}})
			return
		}

		filter := models.ProductFilter{Search: q, Limit: 5, Page: 1}
		products, _, _ := productSvc.List(c.Request.Context(), filter, false)

		suggestions := make([]models.SearchSuggestion, 0, len(products))
		for _, p := range products {
			img := ""
			if len(p.Images) > 0 {
				img = p.Images[0]
			}
			suggestions = append(suggestions, models.SearchSuggestion{
				Type:  "product",
				Label: p.Name,
				Slug:  "/product/" + p.Slug,
				Image: img,
			})
		}
		c.JSON(http.StatusOK, gin.H{"data": suggestions})
	}
}
