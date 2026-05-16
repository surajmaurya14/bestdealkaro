package services

import (
	"context"
	"fmt"
	"strings"
	"time"
	"unicode"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ProductService struct {
	repo  *repositories.ProductRepository
	cache *MemoryCache
}

func NewProductService(repo *repositories.ProductRepository, cache *MemoryCache) *ProductService {
	return &ProductService{repo: repo, cache: cache}
}

func (s *ProductService) Create(ctx context.Context, req *models.CreateProductRequest) (*models.Product, error) {
	slug := req.Slug
	if slug == "" {
		slug = generateSlug(req.Name)
	}
	// Ensure slug is unique — append a counter suffix on collision. Using a
	// counter instead of the wallclock means same-second creates don't clash.
	if existing, _ := s.repo.GetBySlugAny(ctx, slug); existing != nil {
		base := slug
		for i := 2; i < 1000; i++ {
			candidate := fmt.Sprintf("%s-%d", base, i)
			if found, _ := s.repo.GetBySlugAny(ctx, candidate); found == nil {
				slug = candidate
				break
			}
		}
	}

	var catID primitive.ObjectID
	if req.CategoryID != "" {
		id, err := primitive.ObjectIDFromHex(req.CategoryID)
		if err == nil {
			catID = id
		}
	}

	p := &models.Product{
		Name:        req.Name,
		Slug:        slug,
		Description: req.Description,
		ShortDesc:   req.ShortDesc,
		Category:    req.Category,
		CategoryID:  catID,
		Images:      req.Images,
		Specs:       req.Specs,
		Affiliates:  req.Affiliates,
		Tags:        req.Tags,
		Brand:       req.Brand,
		Model:       req.Model,
		Featured:    req.Featured,
		Active:      req.Active,
		MetaTitle:   req.MetaTitle,
		MetaDesc:    req.MetaDesc,
		Rating:      req.Rating,
		ReviewCount: req.ReviewCount,
	}

	if err := s.repo.Create(ctx, p); err != nil {
		return nil, err
	}

	s.cache.InvalidatePattern("products:")
	return p, nil
}

func (s *ProductService) Update(ctx context.Context, id string, req *models.CreateProductRequest) (*models.Product, error) {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid product ID")
	}

	existing, err := s.repo.GetByID(ctx, objID)
	if err != nil {
		return nil, err
	}

	slug := req.Slug
	if slug == "" {
		slug = existing.Slug
	}
	// If the admin changed the slug, make sure nothing else owns it
	// (including inactive products — the unique index covers both).
	if slug != existing.Slug {
		if other, _ := s.repo.GetBySlugAny(ctx, slug); other != nil && other.ID != objID {
			return nil, fmt.Errorf("slug %q is already in use by another product", slug)
		}
	}

	var catID primitive.ObjectID
	if req.CategoryID != "" {
		catID, _ = primitive.ObjectIDFromHex(req.CategoryID)
	}

	existing.Name = req.Name
	existing.Slug = slug
	existing.Description = req.Description
	existing.ShortDesc = req.ShortDesc
	existing.Category = req.Category
	existing.CategoryID = catID
	existing.Images = req.Images
	existing.Specs = req.Specs
	existing.Affiliates = req.Affiliates
	existing.Tags = req.Tags
	existing.Brand = req.Brand
	existing.Model = req.Model
	existing.Featured = req.Featured
	existing.Active = req.Active
	existing.MetaTitle = req.MetaTitle
	existing.MetaDesc = req.MetaDesc
	// Always copy rating/reviewCount — admin can reset to 0 explicitly.
	existing.Rating = req.Rating
	existing.ReviewCount = req.ReviewCount

	if err := s.repo.Update(ctx, objID, existing); err != nil {
		return nil, err
	}

	s.cache.Delete("product:" + existing.Slug)
	s.cache.InvalidatePattern("products:")
	return existing, nil
}

func (s *ProductService) Delete(ctx context.Context, id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return fmt.Errorf("invalid product ID")
	}
	s.cache.InvalidatePattern("products:")
	return s.repo.Delete(ctx, objID)
}

// GetByID fetches a product by its ObjectID. Used by admin flows where the
// public slug+active filter does not apply.
func (s *ProductService) GetByID(ctx context.Context, id string) (*models.Product, error) {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, fmt.Errorf("invalid product ID")
	}
	return s.repo.GetByID(ctx, objID)
}

func (s *ProductService) GetBySlug(ctx context.Context, slug string) (*models.Product, error) {
	cacheKey := "product:" + slug
	if cached, ok := s.cache.Get(cacheKey); ok {
		return cached.(*models.Product), nil
	}

	p, err := s.repo.GetBySlug(ctx, slug)
	if err != nil {
		return nil, err
	}

	s.cache.Set(cacheKey, p, 5*time.Minute)
	return p, nil
}

func (s *ProductService) List(ctx context.Context, filter models.ProductFilter, adminMode bool) ([]*models.Product, int64, error) {
	cacheKey := fmt.Sprintf("products:%v:%v", filter, adminMode)

	if !adminMode && filter.Search == "" {
		if cached, ok := s.cache.Get(cacheKey); ok {
			data := cached.(struct {
				Products []*models.Product
				Total    int64
			})
			return data.Products, data.Total, nil
		}
	}

	products, total, err := s.repo.List(ctx, filter, adminMode)
	if err != nil {
		return nil, 0, err
	}

	if !adminMode && filter.Search == "" {
		s.cache.Set(cacheKey, struct {
			Products []*models.Product
			Total    int64
		}{products, total}, 2*time.Minute)
	}

	return products, total, nil
}

func (s *ProductService) GetRelated(ctx context.Context, category string, excludeID primitive.ObjectID) ([]*models.Product, error) {
	return s.repo.GetRelated(ctx, category, excludeID, 6)
}

func (s *ProductService) Compare(ctx context.Context, ids []string) ([]*models.Product, error) {
	var objIDs []primitive.ObjectID
	for _, id := range ids {
		objID, err := primitive.ObjectIDFromHex(id)
		if err == nil {
			objIDs = append(objIDs, objID)
		}
	}
	return s.repo.GetByIDs(ctx, objIDs)
}

func (s *ProductService) ToggleActive(ctx context.Context, id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	p, err := s.repo.GetByID(ctx, objID)
	if err != nil {
		return err
	}
	return s.repo.UpdateField(ctx, objID, "active", !p.Active)
}

func (s *ProductService) ToggleFeatured(ctx context.Context, id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	p, err := s.repo.GetByID(ctx, objID)
	if err != nil {
		return err
	}
	return s.repo.UpdateField(ctx, objID, "featured", !p.Featured)
}

func (s *ProductService) GetBrandsByCategory(ctx context.Context, category string) ([]string, error) {
	return s.repo.GetDistinctBrands(ctx, category)
}

func generateSlug(name string) string {
	slug := strings.ToLower(name)
	var result []rune
	for _, r := range slug {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			result = append(result, r)
		} else if unicode.IsSpace(r) || r == '-' {
			if len(result) > 0 && result[len(result)-1] != '-' {
				result = append(result, '-')
			}
		}
	}
	return strings.Trim(string(result), "-")
}
