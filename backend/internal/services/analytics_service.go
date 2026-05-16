package services

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type AnalyticsService struct {
	repo        *repositories.AnalyticsRepository
	productRepo *repositories.ProductRepository
	catRepo     *repositories.CategoryRepository
	seoRepo     *repositories.SEOPageRepository
	alertRepo   *repositories.PriceAlertRepository
	couponRepo  *repositories.CouponRepository
	blogRepo    *repositories.BlogRepository
	secret      []byte // for HMAC unsubscribe tokens
}

func NewAnalyticsService(
	repo *repositories.AnalyticsRepository,
	productRepo *repositories.ProductRepository,
	catRepo *repositories.CategoryRepository,
	seoRepo *repositories.SEOPageRepository,
	alertRepo *repositories.PriceAlertRepository,
	couponRepo *repositories.CouponRepository,
	blogRepo *repositories.BlogRepository,
	secret string,
) *AnalyticsService {
	return &AnalyticsService{
		repo:        repo,
		productRepo: productRepo,
		catRepo:     catRepo,
		seoRepo:     seoRepo,
		alertRepo:   alertRepo,
		couponRepo:  couponRepo,
		blogRepo:    blogRepo,
		secret:      []byte(secret),
	}
}

// UnsubscribeToken returns the HMAC token for a given email. The token plus
// the email is everything the unsubscribe endpoint needs — no DB lookup of
// a separate token store is required, and the token can be embedded directly
// in transactional email links.
func (s *AnalyticsService) UnsubscribeToken(email string) string {
	mac := hmac.New(sha256.New, s.secret)
	mac.Write([]byte(strings.ToLower(strings.TrimSpace(email))))
	return hex.EncodeToString(mac.Sum(nil))
}

// Unsubscribe verifies the token and deactivates the subscriber record.
// Returns nil on success or a non-leaking error if the token is bad.
func (s *AnalyticsService) Unsubscribe(ctx context.Context, email, token string) error {
	email = strings.ToLower(strings.TrimSpace(email))
	if email == "" || token == "" {
		return errors.New("email and token required")
	}
	expected := s.UnsubscribeToken(email)
	if subtle.ConstantTimeCompare([]byte(expected), []byte(token)) != 1 {
		return errors.New("invalid token")
	}
	return s.repo.Unsubscribe(ctx, email)
}

func (s *AnalyticsService) TrackClick(ctx context.Context, req *models.TrackClickRequest, ip, userAgent, referer string) error {
	productID, err := primitive.ObjectIDFromHex(req.ProductID)
	if err != nil {
		return err
	}

	event := &models.ClickEvent{
		ProductID: productID,
		Platform:  req.Platform,
		UserIP:    ip,
		UserAgent: userAgent,
		Referer:   referer,
		SEOPageID: req.SEOPageID,
	}

	go s.productRepo.IncrementClick(context.Background(), productID)
	return s.repo.TrackClick(ctx, event)
}

func (s *AnalyticsService) GetDashboardStats(ctx context.Context) (*models.DashboardStats, error) {
	since := time.Now().AddDate(0, -1, 0)

	totalActiveProducts, _ := s.productRepo.Count(ctx, true)
	allProducts, _ := s.productRepo.Count(ctx, false)
	cats, _ := s.catRepo.List(ctx, false)
	totalClicks, _ := s.repo.TotalClicks(ctx)
	clicksByPlatform, _ := s.repo.GetClicksByPlatform(ctx, since)
	topProducts, _ := s.repo.GetTopProducts(ctx, 10)
	seoPages, _ := s.seoRepo.List(ctx, false)
	subscribers, _ := s.repo.CountSubscribers(ctx)

	var totalCoupons, totalBlogPosts, totalPriceAlerts int64
	if s.couponRepo != nil {
		totalCoupons, _ = s.couponRepo.Count(ctx)
	}
	if s.blogRepo != nil {
		totalBlogPosts, _ = s.blogRepo.Count(ctx)
	}
	if s.alertRepo != nil {
		totalPriceAlerts, _ = s.alertRepo.Count(ctx)
	}

	return &models.DashboardStats{
		TotalProducts:    allProducts,
		ActiveProducts:   totalActiveProducts,
		TotalCategories:  int64(len(cats)),
		TotalClicks:      totalClicks,
		ClicksByPlatform: clicksByPlatform,
		TopProducts:      topProducts,
		TotalSEOPages:    int64(len(seoPages)),
		Subscribers:      subscribers,
		TotalCoupons:     totalCoupons,
		TotalBlogPosts:   totalBlogPosts,
		TotalPriceAlerts: totalPriceAlerts,
	}, nil
}

func (s *AnalyticsService) Subscribe(ctx context.Context, email string) error {
	return s.repo.Subscribe(ctx, email)
}

func (s *AnalyticsService) ListSubscribers(ctx context.Context, page, limit int) ([]*models.Subscriber, int64, error) {
	return s.repo.ListSubscribers(ctx, page, limit)
}
