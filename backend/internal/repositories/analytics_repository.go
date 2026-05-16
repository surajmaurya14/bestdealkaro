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

type AnalyticsRepository struct {
	clicks     *mongo.Collection
	subscribers *mongo.Collection
}

func NewAnalyticsRepository(client *mongo.Client, database string) *AnalyticsRepository {
	return &AnalyticsRepository{
		clicks:     client.Database(database).Collection("click_events"),
		subscribers: client.Database(database).Collection("subscribers"),
	}
}

func (r *AnalyticsRepository) TrackClick(ctx context.Context, event *models.ClickEvent) error {
	event.ID = primitive.NewObjectID()
	event.ClickedAt = time.Now()
	_, err := r.clicks.InsertOne(ctx, event)
	return err
}

func (r *AnalyticsRepository) GetClicksByPlatform(ctx context.Context, since time.Time) ([]models.PlatformClick, error) {
	pipeline := mongo.Pipeline{
		{{Key: "$match", Value: bson.M{"clickedAt": bson.M{"$gte": since}}}},
		{{Key: "$group", Value: bson.M{
			"_id":   "$platform",
			"clicks": bson.M{"$sum": 1},
		}}},
		{{Key: "$sort", Value: bson.M{"clicks": -1}}},
	}
	cursor, err := r.clicks.Aggregate(ctx, pipeline)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var results []struct {
		Platform string `bson:"_id"`
		Clicks   int64  `bson:"clicks"`
	}
	cursor.All(ctx, &results)

	var out []models.PlatformClick
	for _, r := range results {
		out = append(out, models.PlatformClick{Platform: r.Platform, Clicks: r.Clicks})
	}
	return out, nil
}

func (r *AnalyticsRepository) GetTopProducts(ctx context.Context, limit int) ([]models.ProductClick, error) {
	since := time.Now().AddDate(0, 0, -30)
	pipeline := mongo.Pipeline{
		{{Key: "$match", Value: bson.M{"clickedAt": bson.M{"$gte": since}}}},
		{{Key: "$group", Value: bson.M{
			"_id":    "$productId",
			"clicks": bson.M{"$sum": 1},
		}}},
		{{Key: "$sort", Value: bson.M{"clicks": -1}}},
		{{Key: "$limit", Value: limit}},
		{{Key: "$lookup", Value: bson.M{
			"from":         "products",
			"localField":   "_id",
			"foreignField": "_id",
			"as":           "product",
		}}},
		{{Key: "$unwind", Value: bson.M{"path": "$product", "preserveNullAndEmptyArrays": true}}},
	}
	cursor, err := r.clicks.Aggregate(ctx, pipeline)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var results []struct {
		ProductID primitive.ObjectID `bson:"_id"`
		Clicks    int64              `bson:"clicks"`
		Product   struct {
			Name string `bson:"name"`
		} `bson:"product"`
	}
	cursor.All(ctx, &results)

	var out []models.ProductClick
	for _, r := range results {
		out = append(out, models.ProductClick{
			ProductID:   r.ProductID.Hex(),
			ProductName: r.Product.Name,
			Clicks:      r.Clicks,
		})
	}
	return out, nil
}

func (r *AnalyticsRepository) TotalClicks(ctx context.Context) (int64, error) {
	return r.clicks.CountDocuments(ctx, bson.M{})
}

func (r *AnalyticsRepository) Subscribe(ctx context.Context, email string) error {
	// Single-roundtrip upsert: idempotent, race-free, and reactivates a
	// previously-unsubscribed address without creating duplicates.
	now := time.Now()
	_, err := r.subscribers.UpdateOne(
		ctx,
		bson.M{"email": email},
		bson.M{
			"$setOnInsert": bson.M{
				"_id":          primitive.NewObjectID(),
				"email":        email,
				"subscribedAt": now,
			},
			"$set": bson.M{"active": true},
		},
		options.Update().SetUpsert(true),
	)
	return err
}

func (r *AnalyticsRepository) CountSubscribers(ctx context.Context) (int64, error) {
	return r.subscribers.CountDocuments(ctx, bson.M{"active": true})
}

// Unsubscribe flips the active flag for a subscriber. Returns nil even when
// the email isn't known — we don't want to leak which addresses are on file.
func (r *AnalyticsRepository) Unsubscribe(ctx context.Context, email string) error {
	_, err := r.subscribers.UpdateOne(
		ctx,
		bson.M{"email": email},
		bson.M{"$set": bson.M{"active": false}},
	)
	return err
}

// ListSubscribers returns a paginated slice of subscribers plus the total
// count. The admin UI uses this; callers MUST supply a sensible limit to
// avoid materialising the entire collection into memory.
func (r *AnalyticsRepository) ListSubscribers(ctx context.Context, page, limit int) ([]*models.Subscriber, int64, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	if page < 1 {
		page = 1
	}
	skip := int64((page - 1) * limit)

	total, err := r.subscribers.CountDocuments(ctx, bson.M{})
	if err != nil {
		return nil, 0, err
	}

	opts := options.Find().
		SetSort(bson.D{{Key: "subscribedAt", Value: -1}}).
		SetSkip(skip).
		SetLimit(int64(limit))

	cursor, err := r.subscribers.Find(ctx, bson.M{}, opts)
	if err != nil {
		return nil, 0, err
	}
	defer cursor.Close(ctx)

	var subs []*models.Subscriber
	if err := cursor.All(ctx, &subs); err != nil {
		return nil, 0, err
	}
	return subs, total, nil
}
