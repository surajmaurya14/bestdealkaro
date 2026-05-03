package repositories

import (
	"context"
	"time"

	"affiliate-platform/internal/models"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type SEOPageRepository struct {
	col *mongo.Collection
}

func NewSEOPageRepository(client *mongo.Client, database string) *SEOPageRepository {
	return &SEOPageRepository{
		col: client.Database(database).Collection("seo_pages"),
	}
}

func (r *SEOPageRepository) Create(ctx context.Context, p *models.SEOPage) error {
	p.ID = primitive.NewObjectID()
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()
	_, err := r.col.InsertOne(ctx, p)
	return err
}

func (r *SEOPageRepository) Update(ctx context.Context, id primitive.ObjectID, p *models.SEOPage) error {
	p.UpdatedAt = time.Now()
	_, err := r.col.ReplaceOne(ctx, bson.M{"_id": id}, p)
	return err
}

func (r *SEOPageRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (r *SEOPageRepository) GetBySlug(ctx context.Context, slug string) (*models.SEOPage, error) {
	var p models.SEOPage
	err := r.col.FindOne(ctx, bson.M{"slug": slug, "active": true}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *SEOPageRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.SEOPage, error) {
	var p models.SEOPage
	err := r.col.FindOne(ctx, bson.M{"_id": id}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *SEOPageRepository) List(ctx context.Context, activeOnly bool) ([]*models.SEOPage, error) {
	query := bson.M{}
	if activeOnly {
		query["active"] = true
	}
	opts := options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}})
	cursor, err := r.col.Find(ctx, query, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var pages []*models.SEOPage
	cursor.All(ctx, &pages)
	return pages, nil
}

func (r *SEOPageRepository) IncrementView(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$inc": bson.M{"viewCount": 1}})
	return err
}
