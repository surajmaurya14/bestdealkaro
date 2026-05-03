package services

import (
	"context"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type SEOPageService struct {
	repo        *repositories.SEOPageRepository
	productRepo *repositories.ProductRepository
	cache       *MemoryCache
}

func NewSEOPageService(repo *repositories.SEOPageRepository, productRepo *repositories.ProductRepository, cache *MemoryCache) *SEOPageService {
	return &SEOPageService{repo: repo, productRepo: productRepo, cache: cache}
}

func (s *SEOPageService) Create(ctx context.Context, p *models.SEOPage) error {
	s.cache.InvalidatePattern("seopages")
	return s.repo.Create(ctx, p)
}

func (s *SEOPageService) Update(ctx context.Context, id string, p *models.SEOPage) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	s.cache.Delete("seopage:" + p.Slug)
	s.cache.InvalidatePattern("seopages")
	return s.repo.Update(ctx, objID, p)
}

func (s *SEOPageService) Delete(ctx context.Context, id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	s.cache.InvalidatePattern("seopage")
	return s.repo.Delete(ctx, objID)
}

func (s *SEOPageService) GetBySlug(ctx context.Context, slug string) (*models.SEOPage, []*models.Product, error) {
	cacheKey := "seopage:" + slug
	type cached struct {
		Page     *models.SEOPage
		Products []*models.Product
	}
	if c, ok := s.cache.Get(cacheKey); ok {
		d := c.(cached)
		return d.Page, d.Products, nil
	}

	page, err := s.repo.GetBySlug(ctx, slug)
	if err != nil {
		return nil, nil, err
	}

	// Get products based on filter config
	products, err := s.getProductsForPage(ctx, page)
	if err != nil {
		return nil, nil, err
	}

	// Increment view count async
	go s.repo.IncrementView(context.Background(), page.ID)

	s.cache.Set(cacheKey, cached{Page: page, Products: products}, 3*time.Minute)
	return page, products, nil
}

func (s *SEOPageService) List(ctx context.Context, activeOnly bool) ([]*models.SEOPage, error) {
	cacheKey := "seopages:all"
	if activeOnly {
		cacheKey = "seopages:active"
		if c, ok := s.cache.Get(cacheKey); ok {
			return c.([]*models.SEOPage), nil
		}
	}
	pages, err := s.repo.List(ctx, activeOnly)
	if err != nil {
		return nil, err
	}
	if activeOnly {
		s.cache.Set(cacheKey, pages, 5*time.Minute)
	}
	return pages, nil
}

func (s *SEOPageService) getProductsForPage(ctx context.Context, page *models.SEOPage) ([]*models.Product, error) {
	// If manual product IDs specified, fetch those first
	if len(page.ProductIDs) > 0 {
		products, err := s.productRepo.GetByIDs(ctx, page.ProductIDs)
		if err != nil {
			return nil, err
		}
		// If we have enough manual products, return them
		if len(products) >= 6 {
			return products, nil
		}
	}

	// Build filter from page config
	filter := models.ProductFilter{
		Category: page.Category,
		MaxPrice: page.MaxPrice,
		MinPrice: page.MinPrice,
		Brand:    page.Brand,
		Sort:     page.Sort,
		Limit:    20,
		Page:     1,
	}
	if filter.Sort == "" {
		filter.Sort = "rating"
	}

	products, _, err := s.productRepo.List(ctx, filter, false)
	return products, err
}
