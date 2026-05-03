package handlers

import (
	"net/http"
	"strings"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
)

type ProductHandler struct {
	svc *services.ProductService
}

func NewProductHandler(svc *services.ProductService) *ProductHandler {
	return &ProductHandler{svc: svc}
}

func (h *ProductHandler) List(c *gin.Context) {
	var filter models.ProductFilter
	if err := c.ShouldBindQuery(&filter); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	products, total, err := h.svc.List(c.Request.Context(), filter, false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch products"})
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

func (h *ProductHandler) Featured(c *gin.Context) {
	filter := models.ProductFilter{Featured: true, Limit: 8, Page: 1}
	products, _, err := h.svc.List(c.Request.Context(), filter, false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch featured products"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": products})
}

func (h *ProductHandler) GetBySlug(c *gin.Context) {
	slug := c.Param("slug")
	product, err := h.svc.GetBySlug(c.Request.Context(), slug)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
		return
	}

	related, _ := h.svc.GetRelated(c.Request.Context(), product.Category, product.ID)

	c.JSON(http.StatusOK, gin.H{
		"data":    product,
		"related": related,
	})
}

func (h *ProductHandler) Search(c *gin.Context) {
	var filter models.ProductFilter
	c.ShouldBindQuery(&filter)

	if filter.Search == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "search query required"})
		return
	}

	products, total, err := h.svc.List(c.Request.Context(), filter, false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "search failed"})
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

func (h *ProductHandler) ByCategory(c *gin.Context) {
	slug := c.Param("slug")
	var filter models.ProductFilter
	c.ShouldBindQuery(&filter)
	filter.Category = slug

	products, total, err := h.svc.List(c.Request.Context(), filter, false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch products"})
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

func (h *ProductHandler) Compare(c *gin.Context) {
	idsParam := c.Query("ids")
	if idsParam == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ids parameter required"})
		return
	}

	ids := strings.Split(idsParam, ",")
	if len(ids) < 2 || len(ids) > 4 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "compare requires 2-4 product IDs"})
		return
	}

	products, err := h.svc.Compare(c.Request.Context(), ids)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "comparison failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": products})
}

func (h *ProductHandler) ByIDs(c *gin.Context) {
	idsParam := c.Query("ids")
	if idsParam == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ids required"})
		return
	}
	ids := strings.Split(idsParam, ",")
	products, err := h.svc.Compare(c.Request.Context(), ids)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": products})
}

func (h *ProductHandler) Related(c *gin.Context) {
	slug := c.Param("slug")
	product, err := h.svc.GetBySlug(c.Request.Context(), slug)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
		return
	}
	related, _ := h.svc.GetRelated(c.Request.Context(), product.Category, product.ID)
	c.JSON(http.StatusOK, gin.H{"data": related})
}

func (h *ProductHandler) BrandsByCategory(c *gin.Context) {
	slug := c.Param("slug")
	brands, err := h.svc.GetBrandsByCategory(c.Request.Context(), slug)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": brands})
}
