package repositories

import (
	"context"

	"affiliate-platform/internal/models"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type UserRepository struct {
	col *mongo.Collection
}

func NewUserRepository(client *mongo.Client, database string) *UserRepository {
	return &UserRepository{
		col: client.Database(database).Collection("users"),
	}
}

func (r *UserRepository) Create(ctx context.Context, u *models.User) error {
	u.ID = primitive.NewObjectID()
	_, err := r.col.InsertOne(ctx, u)
	return err
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	var u models.User
	err := r.col.FindOne(ctx, bson.M{"email": email}).Decode(&u)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.User, error) {
	var u models.User
	err := r.col.FindOne(ctx, bson.M{"_id": id}).Decode(&u)
	if err != nil {
		return nil, err
	}
	return &u, nil
}

// GetByReferralCode looks up a user by their generated referral code. Returns
// nil, nil when no user matches.
func (r *UserRepository) GetByReferralCode(ctx context.Context, code string) (*models.User, error) {
	if code == "" {
		return nil, nil
	}
	var u models.User
	err := r.col.FindOne(ctx, bson.M{"referralCode": code}).Decode(&u)
	if err == mongo.ErrNoDocuments {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

// CreditPendingCashback atomically increments the referrer's wallet and
// pending cashback. Used to reward a referrer when their invitee signs up.
func (r *UserRepository) CreditPendingCashback(ctx context.Context, id primitive.ObjectID, amount float64) error {
	if amount <= 0 {
		return nil
	}
	_, err := r.col.UpdateOne(
		ctx,
		bson.M{"_id": id},
		bson.M{"$inc": bson.M{
			"pendingCashback": amount,
			"totalEarned":     amount,
		}},
	)
	return err
}
