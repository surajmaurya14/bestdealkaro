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

type BlogRepository struct {
	col *mongo.Collection
}

func NewBlogRepository(client *mongo.Client, database string) *BlogRepository {
	return &BlogRepository{col: client.Database(database).Collection("blog_posts")}
}

func (r *BlogRepository) Create(ctx context.Context, p *models.BlogPost) error {
	p.ID = primitive.NewObjectID()
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()
	_, err := r.col.InsertOne(ctx, p)
	return err
}

func (r *BlogRepository) Update(ctx context.Context, id primitive.ObjectID, p *models.BlogPost) error {
	p.UpdatedAt = time.Now()
	_, err := r.col.ReplaceOne(ctx, bson.M{"_id": id}, p)
	return err
}

func (r *BlogRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (r *BlogRepository) GetBySlug(ctx context.Context, slug string) (*models.BlogPost, error) {
	var p models.BlogPost
	err := r.col.FindOne(ctx, bson.M{"slug": slug, "published": true}).Decode(&p)
	if err != nil {
		return nil, err
	}
	go r.col.UpdateOne(context.Background(), bson.M{"_id": p.ID}, bson.M{"$inc": bson.M{"viewCount": 1}})
	return &p, nil
}

func (r *BlogRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.BlogPost, error) {
	var p models.BlogPost
	err := r.col.FindOne(ctx, bson.M{"_id": id}).Decode(&p)
	return &p, err
}

func (r *BlogRepository) List(ctx context.Context, category string, publishedOnly bool, page, limit int) ([]*models.BlogPost, int64, error) {
	query := bson.M{}
	if publishedOnly {
		query["published"] = true
	}
	if category != "" {
		query["category"] = category
	}
	total, _ := r.col.CountDocuments(ctx, query)
	if limit <= 0 {
		limit = 12
	}
	if page <= 0 {
		page = 1
	}
	skip := int64((page - 1) * limit)
	opts := options.Find().
		SetSort(bson.D{{Key: "featured", Value: -1}, {Key: "createdAt", Value: -1}}).
		SetLimit(int64(limit)).SetSkip(skip).
		SetProjection(bson.M{"content": 0}) // exclude body for list view
	cursor, err := r.col.Find(ctx, query, opts)
	if err != nil {
		return nil, 0, err
	}
	defer cursor.Close(ctx)
	var posts []*models.BlogPost
	cursor.All(ctx, &posts)
	return posts, total, nil
}

func (r *BlogRepository) ListFeatured(ctx context.Context, limit int) ([]*models.BlogPost, error) {
	opts := options.Find().
		SetSort(bson.D{{Key: "createdAt", Value: -1}}).
		SetLimit(int64(limit)).
		SetProjection(bson.M{"content": 0})
	cursor, err := r.col.Find(ctx, bson.M{"published": true, "featured": true}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var posts []*models.BlogPost
	cursor.All(ctx, &posts)
	return posts, nil
}

func (r *BlogRepository) Count(ctx context.Context) (int64, error) {
	return r.col.CountDocuments(ctx, bson.M{"published": true})
}
