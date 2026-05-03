package services

import (
	"context"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type CategoryService struct {
	repo  *repositories.CategoryRepository
	cache *MemoryCache
}

func NewCategoryService(repo *repositories.CategoryRepository, cache *MemoryCache) *CategoryService {
	return &CategoryService{repo: repo, cache: cache}
}

func (s *CategoryService) Create(ctx context.Context, c *models.Category) error {
	c.Active = true
	s.cache.Delete("categories")
	return s.repo.Create(ctx, c)
}

func (s *CategoryService) Update(ctx context.Context, id string, c *models.Category) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	s.cache.Delete("categories")
	return s.repo.Update(ctx, objID, c)
}

func (s *CategoryService) Delete(ctx context.Context, id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	s.cache.Delete("categories")
	return s.repo.Delete(ctx, objID)
}

func (s *CategoryService) GetBySlug(ctx context.Context, slug string) (*models.Category, error) {
	return s.repo.GetBySlug(ctx, slug)
}

func (s *CategoryService) List(ctx context.Context, activeOnly bool) ([]*models.Category, error) {
	if activeOnly {
		if cached, ok := s.cache.Get("categories"); ok {
			return cached.([]*models.Category), nil
		}
	}

	cats, err := s.repo.List(ctx, activeOnly)
	if err != nil {
		return nil, err
	}

	if activeOnly {
		s.cache.Set("categories", cats, 10*time.Minute)
	}
	return cats, nil
}
