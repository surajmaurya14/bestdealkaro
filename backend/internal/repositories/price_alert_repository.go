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

type PriceAlertRepository struct {
	col *mongo.Collection
}

func NewPriceAlertRepository(client *mongo.Client, database string) *PriceAlertRepository {
	return &PriceAlertRepository{col: client.Database(database).Collection("price_alerts")}
}

func (r *PriceAlertRepository) Create(ctx context.Context, alert *models.PriceAlert) error {
	alert.ID = primitive.NewObjectID()
	alert.CreatedAt = time.Now()
	alert.Active = true
	_, err := r.col.InsertOne(ctx, alert)
	return err
}

func (r *PriceAlertRepository) Count(ctx context.Context) (int64, error) {
	return r.col.CountDocuments(ctx, bson.M{"active": true})
}

func (r *PriceAlertRepository) ListActive(ctx context.Context) ([]*models.PriceAlert, error) {
	opts := options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}})
	cursor, err := r.col.Find(ctx, bson.M{"active": true, "triggered": false}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var alerts []*models.PriceAlert
	cursor.All(ctx, &alerts)
	return alerts, nil
}

func (r *PriceAlertRepository) MarkTriggered(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": bson.M{"triggered": true, "active": false}})
	return err
}

func (r *PriceAlertRepository) DeleteByEmail(ctx context.Context, email string) error {
	_, err := r.col.DeleteMany(ctx, bson.M{"email": email})
	return err
}

func (r *PriceAlertRepository) ListAll(ctx context.Context) ([]*models.PriceAlert, error) {
	opts := options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(1000)
	cursor, err := r.col.Find(ctx, bson.M{}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var alerts []*models.PriceAlert
	cursor.All(ctx, &alerts)
	return alerts, nil
}

func (r *PriceAlertRepository) GetByEmail(ctx context.Context, email string) ([]*models.PriceAlert, error) {
	opts := options.Find().SetSort(bson.D{{Key: "createdAt", Value: -1}}).SetLimit(100)
	cursor, err := r.col.Find(ctx, bson.M{"email": email}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var alerts []*models.PriceAlert
	cursor.All(ctx, &alerts)
	return alerts, nil
}
