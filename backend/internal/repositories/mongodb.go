package repositories

import (
	"context"
	"log"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"go.mongodb.org/mongo-driver/mongo/readpref"
)

type MongoDB struct {
	Client   *mongo.Client
	database string
}

func NewMongoDB(uri, database string) (*MongoDB, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	opts := options.Client().ApplyURI(uri)

	// Atlas M0 free tier: max 500 connections shared — be conservative
	isAtlas := strings.Contains(uri, "mongodb+srv") || strings.Contains(uri, "mongodb.net")
	if isAtlas {
		opts.SetMaxPoolSize(10).         // M0 allows ~500 total, keep our share small
			SetMinPoolSize(1).
			SetMaxConnIdleTime(60 * time.Second).
			SetConnectTimeout(30 * time.Second).
			SetServerSelectionTimeout(30 * time.Second).
			SetHeartbeatInterval(30 * time.Second)
	} else {
		// Self-hosted / local
		opts.SetMaxPoolSize(100).
			SetMinPoolSize(5).
			SetMaxConnIdleTime(30 * time.Second)
	}

	client, err := mongo.Connect(ctx, opts)
	if err != nil {
		return nil, err
	}

	// Ping with primary read preference to confirm connectivity
	pingCtx, pingCancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer pingCancel()
	if err := client.Ping(pingCtx, readpref.Primary()); err != nil {
		return nil, err
	}

	if isAtlas {
		log.Println("✅ MongoDB Atlas connected")
	} else {
		log.Println("✅ MongoDB connected")
	}

	return &MongoDB{Client: client, database: database}, nil
}

func (m *MongoDB) Disconnect() {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	m.Client.Disconnect(ctx)
}

// Ping returns nil if the database is reachable. Used by /health.
func (m *MongoDB) Ping(ctx context.Context) error {
	pingCtx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	return m.Client.Ping(pingCtx, readpref.Primary())
}

func (m *MongoDB) CreateIndexes(ctx context.Context) error {
	db := m.Client.Database(m.database)

	// Products indexes
	productsCol := db.Collection("products")
	productIndexes := []mongo.IndexModel{
		{Keys: bson.D{{Key: "slug", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "category", Value: 1}}},
		{Keys: bson.D{{Key: "brand", Value: 1}}},
		{Keys: bson.D{{Key: "lowestPrice", Value: 1}}},
		{Keys: bson.D{{Key: "rating", Value: -1}}},
		{Keys: bson.D{{Key: "active", Value: 1}}},
		{Keys: bson.D{{Key: "featured", Value: 1}}},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
		{Keys: bson.D{{Key: "name", Value: "text"}, {Key: "description", Value: "text"}, {Key: "brand", Value: "text"}, {Key: "tags", Value: "text"}}},
		{Keys: bson.D{{Key: "categoryId", Value: 1}, {Key: "active", Value: 1}, {Key: "lowestPrice", Value: 1}}},
	}
	_, err := productsCol.Indexes().CreateMany(ctx, productIndexes)
	if err != nil {
		return err
	}

	// Categories indexes
	categoriesCol := db.Collection("categories")
	_, err = categoriesCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "slug", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "active", Value: 1}}},
		{Keys: bson.D{{Key: "sortOrder", Value: 1}}},
	})
	if err != nil {
		return err
	}

	// SEO Pages indexes
	seoPagesCol := db.Collection("seo_pages")
	_, err = seoPagesCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "slug", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "active", Value: 1}}},
		{Keys: bson.D{{Key: "category", Value: 1}}},
	})
	if err != nil {
		return err
	}

	// Click events indexes
	clicksCol := db.Collection("click_events")
	_, err = clicksCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "productId", Value: 1}}},
		{Keys: bson.D{{Key: "platform", Value: 1}}},
		{Keys: bson.D{{Key: "clickedAt", Value: -1}}},
		{Keys: bson.D{{Key: "productId", Value: 1}, {Key: "clickedAt", Value: -1}}},
	})
	if err != nil {
		return err
	}

	// Subscribers
	subsCol := db.Collection("subscribers")
	_, err = subsCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "email", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "subscribedAt", Value: -1}}},
	})
	if err != nil {
		return err
	}

	// Users
	usersCol := db.Collection("users")
	_, err = usersCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "email", Value: 1}}, Options: options.Index().SetUnique(true)},
		// Sparse so legacy users without a referral code don't collide.
		{Keys: bson.D{{Key: "referralCode", Value: 1}}, Options: options.Index().SetUnique(true).SetSparse(true)},
	})
	if err != nil {
		return err
	}

	// Coupons
	couponsCol := db.Collection("coupons")
	_, err = couponsCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "code", Value: 1}}},
		{Keys: bson.D{{Key: "platform", Value: 1}}},
		{Keys: bson.D{{Key: "active", Value: 1}}},
		{Keys: bson.D{{Key: "expiresAt", Value: 1}}},
	})
	if err != nil {
		return err
	}

	// Blog posts
	blogCol := db.Collection("blog_posts")
	_, err = blogCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "slug", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "published", Value: 1}}},
		{Keys: bson.D{{Key: "category", Value: 1}}},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
	})
	if err != nil {
		return err
	}

	// Price alerts
	alertsCol := db.Collection("price_alerts")
	_, err = alertsCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "email", Value: 1}}},
		{Keys: bson.D{{Key: "productId", Value: 1}}},
		{Keys: bson.D{{Key: "productSlug", Value: 1}}},
		{Keys: bson.D{{Key: "active", Value: 1}, {Key: "triggered", Value: 1}}},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
	})
	if err != nil {
		return err
	}

	// Reviews
	reviewsCol := db.Collection("reviews")
	_, err = reviewsCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "productSlug", Value: 1}}},
		{Keys: bson.D{{Key: "approved", Value: 1}}},
		{Keys: bson.D{{Key: "authorEmail", Value: 1}, {Key: "productSlug", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "createdAt", Value: -1}}},
	})
	return err
}
