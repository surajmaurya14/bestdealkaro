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

type CouponRepository struct {
	col *mongo.Collection
}

func NewCouponRepository(client *mongo.Client, database string) *CouponRepository {
	return &CouponRepository{col: client.Database(database).Collection("coupons")}
}

func (r *CouponRepository) Create(ctx context.Context, c *models.Coupon) error {
	c.ID = primitive.NewObjectID()
	c.CreatedAt = time.Now()
	c.UpdatedAt = time.Now()
	_, err := r.col.InsertOne(ctx, c)
	return err
}

func (r *CouponRepository) Update(ctx context.Context, id primitive.ObjectID, c *models.Coupon) error {
	c.UpdatedAt = time.Now()
	_, err := r.col.ReplaceOne(ctx, bson.M{"_id": id}, c)
	return err
}

func (r *CouponRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (r *CouponRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.Coupon, error) {
	var c models.Coupon
	err := r.col.FindOne(ctx, bson.M{"_id": id}).Decode(&c)
	return &c, err
}

func (r *CouponRepository) List(ctx context.Context, filter models.CouponFilter) ([]*models.Coupon, int64, error) {
	query := bson.M{}
	// Compose multiple $or clauses under $and so they don't clobber each other.
	var ands bson.A
	if filter.Active {
		query["active"] = true
		ands = append(ands, bson.M{"$or": bson.A{
			bson.M{"expiresAt": bson.M{"$exists": false}},
			bson.M{"expiresAt": nil},
			bson.M{"expiresAt": bson.M{"$gt": time.Now()}},
		}})
	}
	if filter.Platform != "" {
		ands = append(ands, bson.M{"$or": bson.A{
			bson.M{"platform": filter.Platform},
			bson.M{"platform": "all"},
			bson.M{"platform": ""},
		}})
	}
	if len(ands) > 0 {
		query["$and"] = ands
	}
	if filter.Category != "" {
		query["category"] = filter.Category
	}

	total, _ := r.col.CountDocuments(ctx, query)
	limit := int64(20)
	if filter.Limit > 0 {
		limit = int64(filter.Limit)
	}
	page := int64(1)
	if filter.Page > 1 {
		page = int64(filter.Page)
	}
	skip := (page - 1) * limit
	opts := options.Find().
		SetSort(bson.D{{Key: "verified", Value: -1}, {Key: "usageCount", Value: -1}}).
		SetLimit(limit).SetSkip(skip)

	cursor, err := r.col.Find(ctx, query, opts)
	if err != nil {
		return nil, 0, err
	}
	defer cursor.Close(ctx)
	var coupons []*models.Coupon
	cursor.All(ctx, &coupons)
	return coupons, total, nil
}

func (r *CouponRepository) IncrementUsage(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$inc": bson.M{"usageCount": 1}})
	return err
}

func (r *CouponRepository) Count(ctx context.Context) (int64, error) {
	return r.col.CountDocuments(ctx, bson.M{"active": true})
}
