package handlers

import (
	"net/http"
	"strings"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ReviewHandler struct {
	repo       *repositories.ReviewRepository
	productSvc *services.ProductService
}

func NewReviewHandler(repo *repositories.ReviewRepository, productSvc *services.ProductService) *ReviewHandler {
	return &ReviewHandler{repo: repo, productSvc: productSvc}
}

// POST /api/v1/reviews — Submit a review (pending approval)
func (h *ReviewHandler) Create(c *gin.Context) {
	var req models.CreateReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Resolve ProductID from the slug so the row joins cleanly to products.
	// Don't hard-fail if it can't be resolved (e.g. the product was deleted) —
	// the row is still useful for moderation and can be displayed by slug.
	var productID primitive.ObjectID
	if h.productSvc != nil {
		if p, err := h.productSvc.GetBySlug(c.Request.Context(), req.ProductSlug); err == nil && p != nil {
			productID = p.ID
		}
	}

	review := &models.Review{
		ProductID:   productID,
		ProductSlug: req.ProductSlug,
		AuthorName:  strings.TrimSpace(req.AuthorName),
		AuthorEmail: strings.ToLower(strings.TrimSpace(req.AuthorEmail)),
		Rating:      req.Rating,
		Title:       strings.TrimSpace(req.Title),
		Body:        strings.TrimSpace(req.Body),
		Approved:    false,
	}

	if err := h.repo.Create(c.Request.Context(), review); err != nil {
		// Most likely a duplicate (unique index on email+slug). Tell the
		// client honestly instead of pretending success.
		if strings.Contains(strings.ToLower(err.Error()), "duplicate") {
			c.JSON(http.StatusConflict, gin.H{
				"error": "You've already reviewed this product. Reach out to support to update it.",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not submit review, please try again"})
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
