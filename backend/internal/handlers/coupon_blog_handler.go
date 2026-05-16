package handlers

import (
	"context"
	"net/http"
	"strconv"
	"strings"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// ==================== COUPON HANDLER ====================

type CouponHandler struct {
	repo *repositories.CouponRepository
}

func NewCouponHandler(repo *repositories.CouponRepository) *CouponHandler {
	return &CouponHandler{repo: repo}
}

func (h *CouponHandler) List(c *gin.Context) {
	var filter models.CouponFilter
	c.ShouldBindQuery(&filter)
	filter.Active = true // public API only shows active
	if filter.Limit == 0 {
		filter.Limit = 20
	}
	coupons, total, err := h.repo.List(c.Request.Context(), filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": coupons, "total": total})
}

func (h *CouponHandler) Get(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	coupon, err := h.repo.GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": coupon})
}

func (h *CouponHandler) TrackUsage(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	// Detached context so the increment isn't cancelled when the handler returns.
	go func() { _ = h.repo.IncrementUsage(context.Background(), id) }()
	c.JSON(http.StatusOK, gin.H{"message": "tracked"})
}

// Admin CRUD
func (h *CouponHandler) AdminList(c *gin.Context) {
	var filter models.CouponFilter
	c.ShouldBindQuery(&filter)
	filter.Active = false
	coupons, total, err := h.repo.List(c.Request.Context(), filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": coupons, "total": total})
}

func (h *CouponHandler) AdminCreate(c *gin.Context) {
	var req models.CreateCouponRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	coupon := &models.Coupon{
		Code:         strings.ToUpper(strings.TrimSpace(req.Code)),
		Title:        req.Title,
		Description:  req.Description,
		Platform:     req.Platform,
		Category:     req.Category,
		Discount:     req.Discount,
		MinOrder:     req.MinOrder,
		MaxDiscount:  req.MaxDiscount,
		ExpiresAt:    req.ExpiresAt,
		Verified:     req.Verified,
		Active:       req.Active,
		AffiliateURL: req.AffiliateURL,
	}
	if err := h.repo.Create(c.Request.Context(), coupon); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": coupon})
}

func (h *CouponHandler) AdminUpdate(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	var coupon models.Coupon
	if err := c.ShouldBindJSON(&coupon); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	coupon.ID = id
	if err := h.repo.Update(c.Request.Context(), id, &coupon); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": coupon})
}

func (h *CouponHandler) AdminDelete(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	if err := h.repo.Delete(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

// ==================== BLOG HANDLER ====================

type BlogHandler struct {
	repo *repositories.BlogRepository
}

func NewBlogHandler(repo *repositories.BlogRepository) *BlogHandler {
	return &BlogHandler{repo: repo}
}

func (h *BlogHandler) List(c *gin.Context) {
	category := c.Query("category")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "12"))
	posts, total, err := h.repo.List(c.Request.Context(), category, true, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"data":  posts,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

func (h *BlogHandler) GetBySlug(c *gin.Context) {
	post, err := h.repo.GetBySlug(c.Request.Context(), c.Param("slug"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": post})
}

func (h *BlogHandler) Featured(c *gin.Context) {
	posts, err := h.repo.ListFeatured(c.Request.Context(), 6)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": posts})
}

// Admin
func (h *BlogHandler) AdminList(c *gin.Context) {
	category := c.Query("category")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	posts, total, err := h.repo.List(c.Request.Context(), category, false, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": posts, "total": total})
}

func (h *BlogHandler) AdminCreate(c *gin.Context) {
	var req models.CreateBlogPostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	// Generate slug if not provided
	if req.Slug == "" {
		req.Slug = slugify(req.Title)
	}
	// Parse related product IDs
	var relatedIDs []primitive.ObjectID
	for _, idStr := range req.RelatedProductIDs {
		if objID, err := primitive.ObjectIDFromHex(idStr); err == nil {
			relatedIDs = append(relatedIDs, objID)
		}
	}
	post := &models.BlogPost{
		Title:             req.Title,
		Slug:              req.Slug,
		Excerpt:           req.Excerpt,
		Content:           req.Content,
		CoverImage:        req.CoverImage,
		Category:          req.Category,
		Tags:              req.Tags,
		MetaTitle:         req.MetaTitle,
		MetaDesc:          req.MetaDesc,
		Featured:          req.Featured,
		Published:         req.Published,
		RelatedProductIDs: relatedIDs,
	}
	if err := h.repo.Create(c.Request.Context(), post); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": post})
}

func (h *BlogHandler) AdminUpdate(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	var post models.BlogPost
	if err := c.ShouldBindJSON(&post); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	post.ID = id
	if err := h.repo.Update(c.Request.Context(), id, &post); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": post})
}

func (h *BlogHandler) AdminDelete(c *gin.Context) {
	id, err := primitive.ObjectIDFromHex(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	if err := h.repo.Delete(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

// ==================== PRICE ALERT HANDLER ====================


// ==================== HELPER ====================

func slugify(s string) string {
	s = strings.ToLower(s)
	words := strings.Fields(s)
	result := strings.Join(words, "-")
	// Remove non-alphanumeric except hyphens
	var clean []rune
	for _, r := range result {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			clean = append(clean, r)
		}
	}
	slug := string(clean)
	// Add timestamp suffix for uniqueness
	slug += "-" + strconv.FormatInt(time.Now().Unix(), 36)
	return slug
}
