package repositories

import (
	"context"
	"strings"
	"time"

	"affiliate-platform/internal/models"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type ProductRepository struct {
	col *mongo.Collection
}

func NewProductRepository(client *mongo.Client, database string) *ProductRepository {
	return &ProductRepository{
		col: client.Database(database).Collection("products"),
	}
}

func (r *ProductRepository) Create(ctx context.Context, p *models.Product) error {
	p.ID = primitive.NewObjectID()
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()
	p.LowestPrice = computeLowestPrice(p.Affiliates)
	p.HighestPrice = computeHighestPrice(p.Affiliates)
	_, err := r.col.InsertOne(ctx, p)
	return err
}

func (r *ProductRepository) Update(ctx context.Context, id primitive.ObjectID, p *models.Product) error {
	p.UpdatedAt = time.Now()
	p.LowestPrice = computeLowestPrice(p.Affiliates)
	p.HighestPrice = computeHighestPrice(p.Affiliates)
	_, err := r.col.ReplaceOne(ctx, bson.M{"_id": id}, p)
	return err
}

func (r *ProductRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (r *ProductRepository) GetBySlug(ctx context.Context, slug string) (*models.Product, error) {
	var p models.Product
	err := r.col.FindOne(ctx, bson.M{"slug": slug, "active": true}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

// GetBySlugAny finds a product by slug regardless of its active flag.
// Used by admin flows that need to detect slug collisions across both
// live and disabled products.
func (r *ProductRepository) GetBySlugAny(ctx context.Context, slug string) (*models.Product, error) {
	var p models.Product
	err := r.col.FindOne(ctx, bson.M{"slug": slug}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *ProductRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.Product, error) {
	var p models.Product
	err := r.col.FindOne(ctx, bson.M{"_id": id}).Decode(&p)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *ProductRepository) List(ctx context.Context, filter models.ProductFilter, adminMode bool) ([]*models.Product, int64, error) {
	query := bson.M{}

	if !adminMode {
		query["active"] = true
	}

	if filter.Category != "" {
		query["category"] = filter.Category
	}
	if filter.MinPrice > 0 {
		query["lowestPrice"] = bson.M{"$gte": filter.MinPrice}
	}
	if filter.MaxPrice > 0 {
		if _, ok := query["lowestPrice"]; ok {
			query["lowestPrice"].(bson.M)["$lte"] = filter.MaxPrice
		} else {
			query["lowestPrice"] = bson.M{"$lte": filter.MaxPrice}
		}
	}
	if filter.MinRating > 0 {
		query["rating"] = bson.M{"$gte": filter.MinRating}
	}
	if filter.Featured {
		query["featured"] = true
	}
	if filter.Search != "" {
		query["$text"] = bson.M{"$search": filter.Search}
	}
	if filter.Brand != "" {
		query["brand"] = filter.Brand
	}
	if filter.Tags != "" {
		// Tags arrive as a comma-separated string from the UI. Match products
		// that carry ANY of the requested tags (OR semantics, "$in").
		parts := strings.Split(filter.Tags, ",")
		clean := make([]string, 0, len(parts))
		for _, t := range parts {
			t = strings.TrimSpace(t)
			if t != "" {
				clean = append(clean, t)
			}
		}
		if len(clean) > 0 {
			query["tags"] = bson.M{"$in": clean}
		}
	}
	// Affiliate-level filters operate on the affiliates array.
	affElemMatch := bson.M{}
	if filter.Platform != "" {
		affElemMatch["platform"] = filter.Platform
	}
	if filter.InStock {
		// "In Stock" is the convention used in seeds and the admin form.
		affElemMatch["availability"] = "In Stock"
	}
	if filter.MinDiscount > 0 {
		affElemMatch["discount"] = bson.M{"$gte": filter.MinDiscount}
	}
	if len(affElemMatch) > 0 {
		// Use $elemMatch so all conditions apply to the SAME affiliate entry.
		query["affiliates"] = bson.M{"$elemMatch": affElemMatch}
	}

	total, err := r.col.CountDocuments(ctx, query)
	if err != nil {
		return nil, 0, err
	}

	opts := options.Find()
	// Sorting
	switch filter.Sort {
	case "price_asc":
		opts.SetSort(bson.D{{Key: "lowestPrice", Value: 1}})
	case "price_desc":
		opts.SetSort(bson.D{{Key: "lowestPrice", Value: -1}})
	case "rating":
		opts.SetSort(bson.D{{Key: "rating", Value: -1}})
	case "views", "trending":
		opts.SetSort(bson.D{{Key: "viewCount", Value: -1}, {Key: "clickCount", Value: -1}})
	case "popular":
		opts.SetSort(bson.D{{Key: "clickCount", Value: -1}})
	case "newest", "":
		opts.SetSort(bson.D{{Key: "createdAt", Value: -1}})
	default:
		opts.SetSort(bson.D{{Key: "createdAt", Value: -1}})
	}

	page := filter.Page
	if page < 1 {
		page = 1
	}
	limit := filter.Limit
	if limit < 1 || limit > 100 {
		limit = 20
	}
	opts.SetSkip(int64((page - 1) * limit))
	opts.SetLimit(int64(limit))

	cursor, err := r.col.Find(ctx, query, opts)
	if err != nil {
		return nil, 0, err
	}
	defer cursor.Close(ctx)

	var products []*models.Product
	if err := cursor.All(ctx, &products); err != nil {
		return nil, 0, err
	}
	return products, total, nil
}

func (r *ProductRepository) GetByIDs(ctx context.Context, ids []primitive.ObjectID) ([]*models.Product, error) {
	cursor, err := r.col.Find(ctx, bson.M{"_id": bson.M{"$in": ids}, "active": true})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var products []*models.Product
	cursor.All(ctx, &products)
	return products, nil
}

func (r *ProductRepository) GetRelated(ctx context.Context, category string, excludeID primitive.ObjectID, limit int) ([]*models.Product, error) {
	opts := options.Find().SetLimit(int64(limit)).SetSort(bson.D{{Key: "rating", Value: -1}})
	cursor, err := r.col.Find(ctx, bson.M{
		"category": category,
		"active":   true,
		"_id":      bson.M{"$ne": excludeID},
	}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	var products []*models.Product
	cursor.All(ctx, &products)
	return products, nil
}

func (r *ProductRepository) UpdateField(ctx context.Context, id primitive.ObjectID, field string, value interface{}) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{
		"$set": bson.M{field: value, "updatedAt": time.Now()},
	})
	return err
}

func (r *ProductRepository) IncrementClick(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$inc": bson.M{"clickCount": 1}})
	return err
}

func (r *ProductRepository) IncrementView(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$inc": bson.M{"viewCount": 1}})
	return err
}

func (r *ProductRepository) Count(ctx context.Context, activeOnly bool) (int64, error) {
	query := bson.M{}
	if activeOnly {
		query["active"] = true
	}
	return r.col.CountDocuments(context.Background(), query)
}

func (r *ProductRepository) GetDistinctBrands(ctx context.Context, category string) ([]string, error) {
	query := bson.M{"active": true}
	if category != "" {
		query["category"] = category
	}
	brands, err := r.col.Distinct(ctx, "brand", query)
	if err != nil {
		return nil, err
	}
	var result []string
	for _, b := range brands {
		if s, ok := b.(string); ok && s != "" {
			result = append(result, s)
		}
	}
	return result, nil
}

func (r *ProductRepository) AddPriceHistory(ctx context.Context, id primitive.ObjectID, history models.PriceHistory) error {
	_, err := r.col.UpdateOne(ctx, bson.M{"_id": id}, bson.M{
		"$push": bson.M{
			"priceHistory": bson.M{
				"$each":  []models.PriceHistory{history},
				"$slice": -90, // keep last 90 entries
			},
		},
	})
	return err
}

func computeLowestPrice(affiliates []models.AffiliateLink) float64 {
	lowest := 0.0
	for _, a := range affiliates {
		if a.Price > 0 && (lowest == 0 || a.Price < lowest) {
			lowest = a.Price
		}
	}
	return lowest
}

func computeHighestPrice(affiliates []models.AffiliateLink) float64 {
	highest := 0.0
	for _, a := range affiliates {
		if a.Price > highest {
			highest = a.Price
		}
	}
	return highest
}
