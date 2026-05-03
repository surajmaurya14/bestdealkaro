package handlers

import (
	"net/http"

	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
)

type SEOPageHandler struct {
	svc *services.SEOPageService
}

func NewSEOPageHandler(svc *services.SEOPageService) *SEOPageHandler {
	return &SEOPageHandler{svc: svc}
}

func (h *SEOPageHandler) List(c *gin.Context) {
	pages, err := h.svc.List(c.Request.Context(), true)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch pages"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": pages})
}

func (h *SEOPageHandler) GetBySlug(c *gin.Context) {
	slug := c.Param("slug")
	page, products, err := h.svc.GetBySlug(c.Request.Context(), slug)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "page not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"data":     page,
		"products": products,
	})
}
