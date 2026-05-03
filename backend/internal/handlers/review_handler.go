package handlers

import (
	"net/http"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ReviewHandler struct {
	repo *repositories.ReviewRepository
}

func NewReviewHandler(repo *repositories.ReviewRepository) *ReviewHandler {
	return &ReviewHandler{repo: repo}
}

// POST /api/v1/reviews — Submit a review (pending approval)
func (h *ReviewHandler) Create(c *gin.Context) {
	var req models.CreateReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	review := &models.Review{
		ProductSlug: req.ProductSlug,
		AuthorName:  req.AuthorName,
		AuthorEmail: req.AuthorEmail,
		Rating:      req.Rating,
		Title:       req.Title,
		Body:        req.Body,
		Approved:    false,
	}

	if err := h.repo.Create(c.Request.Context(), review); err != nil {
		// Duplicate review (same email + product) → silently succeed
		c.JSON(http.StatusOK, gin.H{"message": "Review submitted for approval. Thank you!", "data": nil})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Review submitted! It will appear after moderation.",
		"data":    review,
	})
}

// GET /api/v1/reviews?slug=xxx — List approved reviews for a product
func (h *ReviewHandler) ListByProduct(c *gin.Context) {
	slug := c.Query("slug")
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "slug is required"})
		return
	}

	reviews, err := h.repo.ListByProduct(c.Request.Context(), slug)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch reviews"})
		return
	}

	avg, count, _ := h.repo.AverageRating(c.Request.Context(), slug)

	c.JSON(http.StatusOK, gin.H{
		"data": reviews,
		"meta": gin.H{
			"averageRating": avg,
			"totalReviews":  count,
		},
	})
}

// POST /api/v1/reviews/:id/helpful — Mark review as helpful
func (h *ReviewHandler) MarkHelpful(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	h.repo.MarkHelpful(c.Request.Context(), id)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// --- Admin ---

// GET /admin/reviews — List all reviews for moderation
func (h *ReviewHandler) AdminList(c *gin.Context) {
	reviews, err := h.repo.ListAll(c.Request.Context(), false)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch reviews"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": reviews})
}

// PATCH /admin/reviews/:id/approve — Approve a review
func (h *ReviewHandler) AdminApprove(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	if err := h.repo.Approve(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to approve"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

// DELETE /admin/reviews/:id — Delete a review
func (h *ReviewHandler) AdminDelete(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	if err := h.repo.Delete(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}
