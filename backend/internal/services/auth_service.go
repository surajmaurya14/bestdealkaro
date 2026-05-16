package services

import (
	"context"
	"crypto/rand"
	"encoding/base32"
	"errors"
	"strings"
	"time"

	"affiliate-platform/internal/models"
	"affiliate-platform/internal/repositories"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// ReferralBonus is the rupee amount credited to the referrer's pending
// cashback when their invitee signs up. Kept as a service-level constant
// so it can be tuned without touching the model layer.
const ReferralBonus = 50.0

type AuthService struct {
	userRepo  *repositories.UserRepository
	jwtSecret string
}

func NewAuthService(userRepo *repositories.UserRepository, jwtSecret string) *AuthService {
	return &AuthService{userRepo: userRepo, jwtSecret: jwtSecret}
}

type Claims struct {
	UserID string `json:"userId"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

func (s *AuthService) Register(ctx context.Context, req *models.RegisterRequest, role string) (*models.AuthResponse, error) {
	// Check existing
	existing, _ := s.userRepo.GetByEmail(ctx, req.Email)
	if existing != nil {
		return nil, errors.New("email already registered")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	// Resolve the referrer (if any) before creating the new user, so we can
	// store a normalised pointer and immediately credit them.
	referralCode := strings.ToUpper(strings.TrimSpace(req.ReferralCode))
	var referrer *models.User
	if referralCode != "" {
		referrer, _ = s.userRepo.GetByReferralCode(ctx, referralCode)
	}

	// Ensure the generated referral code is unique. With 5 random bytes the
	// collision probability is negligible, but we retry a handful of times to
	// stay safe under load.
	var newCode string
	for i := 0; i < 5; i++ {
		newCode = generateReferralCode()
		if existing, _ := s.userRepo.GetByReferralCode(ctx, newCode); existing == nil {
			break
		}
	}

	user := &models.User{
		Name:         strings.TrimSpace(req.Name),
		Email:        strings.ToLower(strings.TrimSpace(req.Email)),
		PasswordHash: string(hash),
		Role:         role,
		Active:       true,
		ReferralCode: newCode,
		CreatedAt:    time.Now(),
	}
	if referrer != nil {
		user.ReferredBy = referrer.ReferralCode
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	// Credit the referrer asynchronously — failure here must not block signup.
	if referrer != nil {
		referrerID := referrer.ID
		go func() {
			_ = s.userRepo.CreditPendingCashback(context.Background(), referrerID, ReferralBonus)
		}()
	}

	token, err := s.generateToken(user)
	if err != nil {
		return nil, err
	}

	return &models.AuthResponse{Token: token, User: user}, nil
}

func (s *AuthService) Login(ctx context.Context, req *models.LoginRequest) (*models.AuthResponse, error) {
	email := strings.ToLower(strings.TrimSpace(req.Email))
	user, err := s.userRepo.GetByEmail(ctx, email)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return nil, errors.New("invalid credentials")
	}

	if !user.Active {
		return nil, errors.New("account disabled")
	}

	token, err := s.generateToken(user)
	if err != nil {
		return nil, err
	}

	return &models.AuthResponse{Token: token, User: user}, nil
}

func (s *AuthService) ValidateToken(tokenStr string) (*Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		return []byte(s.jwtSecret), nil
	})
	if err != nil || !token.Valid {
		return nil, errors.New("invalid token")
	}
	return claims, nil
}

func (s *AuthService) generateToken(user *models.User) (string, error) {
	claims := Claims{
		UserID: user.ID.Hex(),
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.jwtSecret))
}

// generateReferralCode returns an 8-char base32 token (e.g. "JBSWY3DP")
func generateReferralCode() string {
	b := make([]byte, 5)
	if _, err := rand.Read(b); err != nil {
		return "BDK" + time.Now().Format("0405")
	}
	return strings.ToUpper(strings.TrimRight(base32.StdEncoding.EncodeToString(b), "="))
}
