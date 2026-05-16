package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type AffiliateLink struct {
	Platform     string  `json:"platform" bson:"platform"`
	OriginalURL  string  `json:"originalUrl" bson:"originalUrl"`
	AffiliateURL string  `json:"affiliateUrl" bson:"affiliateUrl"`
	Price        float64 `json:"price" bson:"price"`
	MRP          float64 `json:"mrp" bson:"mrp"`
	Discount     float64 `json:"discount" bson:"discount"`
	Availability string  `json:"availability" bson:"availability"`
}

type Spec struct {
	Key   string `json:"key" bson:"key"`
	Value string `json:"value" bson:"value"`
}

type PriceHistory struct {
	Price      float64   `json:"price" bson:"price"`
	Platform   string    `json:"platform" bson:"platform"`
	RecordedAt time.Time `json:"recordedAt" bson:"recordedAt"`
}

type Product struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Name         string             `json:"name" bson:"name"`
	Slug         string             `json:"slug" bson:"slug"`
	Description  string             `json:"description" bson:"description"`
	ShortDesc    string             `json:"shortDesc" bson:"shortDesc"`
	Category     string             `json:"category" bson:"category"`
	CategoryID   primitive.ObjectID `json:"categoryId" bson:"categoryId,omitempty"`
	Images       []string           `json:"images" bson:"images"`
	Specs        []Spec             `json:"specs" bson:"specs"`
	Affiliates   []AffiliateLink    `json:"affiliates" bson:"affiliates"`
	PriceHistory []PriceHistory     `json:"priceHistory,omitempty" bson:"priceHistory,omitempty"`
	LowestPrice  float64            `json:"lowestPrice" bson:"lowestPrice"`
	HighestPrice float64            `json:"highestPrice" bson:"highestPrice"`
	Rating       float64            `json:"rating" bson:"rating"`
	ReviewCount  int                `json:"reviewCount" bson:"reviewCount"`
	Featured     bool               `json:"featured" bson:"featured"`
	Active       bool               `json:"active" bson:"active"`
	Tags         []string           `json:"tags" bson:"tags"`
	Brand        string             `json:"brand" bson:"brand"`
	Model        string             `json:"model" bson:"model"`
	ViewCount    int64              `json:"viewCount" bson:"viewCount"`
	ClickCount   int64              `json:"clickCount" bson:"clickCount"`
	MetaTitle    string             `json:"metaTitle" bson:"metaTitle"`
	MetaDesc     string             `json:"metaDesc" bson:"metaDesc"`
	CreatedAt    time.Time          `json:"createdAt" bson:"createdAt"`
	UpdatedAt    time.Time          `json:"updatedAt" bson:"updatedAt"`
}

type Category struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Name         string             `json:"name" bson:"name"`
	Slug         string             `json:"slug" bson:"slug"`
	Description  string             `json:"description" bson:"description"`
	Image        string             `json:"image" bson:"image"`
	Icon         string             `json:"icon" bson:"icon"`
	Active       bool               `json:"active" bson:"active"`
	ProductCount int                `json:"productCount" bson:"productCount"`
	SortOrder    int                `json:"sortOrder" bson:"sortOrder"`
	CreatedAt    time.Time          `json:"createdAt" bson:"createdAt"`
	UpdatedAt    time.Time          `json:"updatedAt" bson:"updatedAt"`
}

// SEOPage — dynamically managed landing pages like "Best Laptops Under 50000"
type SEOPage struct {
	ID          primitive.ObjectID   `json:"id" bson:"_id,omitempty"`
	Title       string               `json:"title" bson:"title"`
	Slug        string               `json:"slug" bson:"slug"`
	Heading     string               `json:"heading" bson:"heading"`
	Description string               `json:"description" bson:"description"`
	Intro       string               `json:"intro" bson:"intro"`
	Category    string               `json:"category" bson:"category"`
	MaxPrice    float64              `json:"maxPrice" bson:"maxPrice"`
	MinPrice    float64              `json:"minPrice" bson:"minPrice"`
	Tags        []string             `json:"tags" bson:"tags"`
	Brand       string               `json:"brand" bson:"brand"`
	Sort        string               `json:"sort" bson:"sort"`
	ProductIDs  []primitive.ObjectID `json:"productIds" bson:"productIds"`
	MetaTitle   string               `json:"metaTitle" bson:"metaTitle"`
	MetaDesc    string               `json:"metaDesc" bson:"metaDesc"`
	FAQs        []FAQ                `json:"faqs" bson:"faqs"`
	Active      bool                 `json:"active" bson:"active"`
	ViewCount   int64                `json:"viewCount" bson:"viewCount"`
	CreatedAt   time.Time            `json:"createdAt" bson:"createdAt"`
	UpdatedAt   time.Time            `json:"updatedAt" bson:"updatedAt"`
}

type FAQ struct {
	Question string `json:"question" bson:"question"`
	Answer   string `json:"answer" bson:"answer"`
}

// ClickEvent — tracks every affiliate link click
type ClickEvent struct {
	ID        primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	ProductID primitive.ObjectID `json:"productId" bson:"productId"`
	Platform  string             `json:"platform" bson:"platform"`
	UserIP    string             `json:"userIp" bson:"userIp"`
	UserAgent string             `json:"userAgent" bson:"userAgent"`
	Referer   string             `json:"referer" bson:"referer"`
	ClickedAt time.Time          `json:"clickedAt" bson:"clickedAt"`
	SEOPageID string             `json:"seoPageId,omitempty" bson:"seoPageId,omitempty"`
}

// Newsletter subscriber
type Subscriber struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Email        string             `json:"email" bson:"email"`
	Active       bool               `json:"active" bson:"active"`
	SubscribedAt time.Time          `json:"subscribedAt" bson:"subscribedAt"`
}

// User
type User struct {
	ID               primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Name             string             `json:"name" bson:"name"`
	Email            string             `json:"email" bson:"email"`
	PasswordHash     string             `json:"-" bson:"passwordHash"`
	Role             string             `json:"role" bson:"role"` // admin, user
	Active           bool               `json:"active" bson:"active"`
	ReferralCode     string             `json:"referralCode" bson:"referralCode,omitempty"`
	ReferredBy       string             `json:"-" bson:"referredBy,omitempty"`
	WalletBalance    float64            `json:"walletBalance" bson:"walletBalance"`
	TotalEarned      float64            `json:"totalEarned" bson:"totalEarned"`
	PendingCashback  float64            `json:"pendingCashback" bson:"pendingCashback"`
	CreatedAt        time.Time          `json:"createdAt" bson:"createdAt"`
}

// ---- DTOs ----

type ProductFilter struct {
	Category    string  `form:"category"`
	MinPrice    float64 `form:"minPrice"`
	MaxPrice    float64 `form:"maxPrice"`
	MinRating   float64 `form:"minRating"`
	MinDiscount float64 `form:"minDiscount"`
	Platform    string  `form:"platform"`
	InStock     bool    `form:"inStock"`
	Sort        string  `form:"sort"`
	Search      string  `form:"q"`
	Brand       string  `form:"brand"`
	Tags        string  `form:"tags"`
	Page        int     `form:"page"`
	Limit       int     `form:"limit"`
	Featured    bool    `form:"featured"`
}

type CreateProductRequest struct {
	Name        string          `json:"name" binding:"required"`
	Slug        string          `json:"slug"`
	Description string          `json:"description"`
	ShortDesc   string          `json:"shortDesc"`
	Category    string          `json:"category" binding:"required"`
	CategoryID  string          `json:"categoryId"`
	Images      []string        `json:"images"`
	Specs       []Spec          `json:"specs"`
	Affiliates  []AffiliateLink `json:"affiliates"`
	Tags        []string        `json:"tags"`
	Brand       string          `json:"brand"`
	Model       string          `json:"model"`
	Featured    bool            `json:"featured"`
	Active      bool            `json:"active"`
	MetaTitle   string          `json:"metaTitle"`
	MetaDesc    string          `json:"metaDesc"`
	Rating      float64         `json:"rating"`
	ReviewCount int             `json:"reviewCount"`
}

type ConvertURLRequest struct {
	URL string `json:"url" binding:"required,url"`
}

type ConvertURLResponse struct {
	Platform     string `json:"platform"`
	ProductID    string `json:"productId"`
	OriginalURL  string `json:"originalUrl"`
	AffiliateURL string `json:"affiliateUrl"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

type RegisterRequest struct {
	Name         string `json:"name" binding:"required"`
	Email        string `json:"email" binding:"required,email"`
	Password     string `json:"password" binding:"required,min=6"`
	ReferralCode string `json:"referralCode"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

type PaginatedResponse struct {
	Data       interface{} `json:"data"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int         `json:"totalPages"`
}

type TrackClickRequest struct {
	ProductID string `json:"productId" binding:"required"`
	Platform  string `json:"platform" binding:"required"`
	SEOPageID string `json:"seoPageId"`
}

type DashboardStats struct {
	TotalProducts    int64            `json:"totalProducts"`
	ActiveProducts   int64            `json:"activeProducts"`
	TotalCategories  int64            `json:"totalCategories"`
	TotalClicks      int64            `json:"totalClicks"`
	ClicksByPlatform []PlatformClick  `json:"clicksByPlatform"`
	TotalSEOPages    int64            `json:"totalSeoPages"`
	Subscribers      int64            `json:"subscribers"`
	TopProducts      []ProductClick   `json:"topProducts"`
	TotalCoupons     int64            `json:"totalCoupons"`
	TotalBlogPosts   int64            `json:"totalBlogPosts"`
	TotalPriceAlerts int64            `json:"totalPriceAlerts"`
}

type PlatformClick struct {
	Platform string `json:"platform"`
	Clicks   int64  `json:"clicks"`
}

type ProductClick struct {
	ProductID   string `json:"productId"`
	ProductName string `json:"productName"`
	Clicks      int64  `json:"clicks"`
}

// ---- COUPON / PROMO CODE ----
type Coupon struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Code         string             `json:"code" bson:"code"`
	Title        string             `json:"title" bson:"title"`
	Description  string             `json:"description" bson:"description"`
	Platform     string             `json:"platform" bson:"platform"`
	Category     string             `json:"category" bson:"category"`
	Discount     string             `json:"discount" bson:"discount"`
	MinOrder     float64            `json:"minOrder" bson:"minOrder"`
	MaxDiscount  float64            `json:"maxDiscount" bson:"maxDiscount"`
	ExpiresAt    *time.Time         `json:"expiresAt" bson:"expiresAt"`
	Verified     bool               `json:"verified" bson:"verified"`
	UsageCount   int64              `json:"usageCount" bson:"usageCount"`
	Active       bool               `json:"active" bson:"active"`
	AffiliateURL string             `json:"affiliateUrl" bson:"affiliateUrl"`
	CreatedAt    time.Time          `json:"createdAt" bson:"createdAt"`
	UpdatedAt    time.Time          `json:"updatedAt" bson:"updatedAt"`
}

// ---- BLOG POST ----
type BlogPost struct {
	ID                primitive.ObjectID   `json:"id" bson:"_id,omitempty"`
	Title             string               `json:"title" bson:"title"`
	Slug              string               `json:"slug" bson:"slug"`
	Excerpt           string               `json:"excerpt" bson:"excerpt"`
	Content           string               `json:"content" bson:"content"`
	CoverImage        string               `json:"coverImage" bson:"coverImage"`
	Category          string               `json:"category" bson:"category"`
	Tags              []string             `json:"tags" bson:"tags"`
	MetaTitle         string               `json:"metaTitle" bson:"metaTitle"`
	MetaDesc          string               `json:"metaDesc" bson:"metaDesc"`
	Featured          bool                 `json:"featured" bson:"featured"`
	Published         bool                 `json:"published" bson:"published"`
	ViewCount         int64                `json:"viewCount" bson:"viewCount"`
	RelatedProductIDs []primitive.ObjectID `json:"relatedProductIds" bson:"relatedProductIds"`
	AuthorName        string               `json:"authorName" bson:"authorName"`
	ReadTimeMin       int                  `json:"readTimeMin" bson:"readTimeMin"`
	CreatedAt         time.Time            `json:"createdAt" bson:"createdAt"`
	UpdatedAt         time.Time            `json:"updatedAt" bson:"updatedAt"`
}

// ---- PRICE ALERT ----
type PriceAlert struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Email       string             `json:"email" bson:"email"`
	ProductID   primitive.ObjectID `json:"productId" bson:"productId"`
	ProductSlug string             `json:"productSlug" bson:"productSlug,omitempty"`
	ProductName string             `json:"productName" bson:"productName,omitempty"`
	TargetPrice float64            `json:"targetPrice" bson:"targetPrice"`
	Platform    string             `json:"platform" bson:"platform"`
	Triggered   bool               `json:"triggered" bson:"triggered"`
	Active      bool               `json:"active" bson:"active"`
	CreatedAt   time.Time          `json:"createdAt" bson:"createdAt"`
}

// ---- DEAL OF THE DAY ----
type DealOfDay struct {
	ID        primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	ProductID primitive.ObjectID `json:"productId" bson:"productId"`
	ExpiresAt time.Time          `json:"expiresAt" bson:"expiresAt"`
	BadgeText string             `json:"badgeText" bson:"badgeText"`
	Active    bool               `json:"active" bson:"active"`
	SortOrder int                `json:"sortOrder" bson:"sortOrder"`
	CreatedAt time.Time          `json:"createdAt" bson:"createdAt"`
}

// DTOs for new models
type CreateCouponRequest struct {
	Code         string     `json:"code" binding:"required"`
	Title        string     `json:"title" binding:"required"`
	Description  string     `json:"description"`
	Platform     string     `json:"platform"`
	Category     string     `json:"category"`
	Discount     string     `json:"discount"`
	MinOrder     float64    `json:"minOrder"`
	MaxDiscount  float64    `json:"maxDiscount"`
	ExpiresAt    *time.Time `json:"expiresAt"`
	Verified     bool       `json:"verified"`
	Active       bool       `json:"active"`
	AffiliateURL string     `json:"affiliateUrl"`
}

type CreateBlogPostRequest struct {
	Title             string   `json:"title" binding:"required"`
	Slug              string   `json:"slug"`
	Excerpt           string   `json:"excerpt"`
	Content           string   `json:"content"`
	CoverImage        string   `json:"coverImage"`
	Category          string   `json:"category"`
	Tags              []string `json:"tags"`
	MetaTitle         string   `json:"metaTitle"`
	MetaDesc          string   `json:"metaDesc"`
	Featured          bool     `json:"featured"`
	Published         bool     `json:"published"`
	RelatedProductIDs []string `json:"relatedProductIds"`
	AuthorName        string   `json:"authorName"`
	ReadTimeMin       int      `json:"readTimeMin"`
}

type PriceAlertRequest struct {
	Email       string  `json:"email" binding:"required,email"`
	ProductID   string  `json:"productId" binding:"required"`
	TargetPrice float64 `json:"targetPrice"`
	Platform    string  `json:"platform"`
}

type CouponFilter struct {
	Platform string `form:"platform"`
	Category string `form:"category"`
	Active   bool   `form:"active"`
	Page     int    `form:"page"`
	Limit    int    `form:"limit"`
}

// SearchSuggestion for autocomplete
type SearchSuggestion struct {
	Type  string `json:"type"` // product, brand, category
	Label string `json:"label"`
	Slug  string `json:"slug"`
	Image string `json:"image,omitempty"`
}

// ---- PRODUCT REVIEW ----
type Review struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	ProductID   primitive.ObjectID `json:"productId" bson:"productId"`
	ProductSlug string             `json:"productSlug" bson:"productSlug"`
	AuthorName  string             `json:"authorName" bson:"authorName"`
	AuthorEmail string             `json:"authorEmail" bson:"authorEmail"`
	Rating      int                `json:"rating" bson:"rating"` // 1-5
	Title       string             `json:"title" bson:"title"`
	Body        string             `json:"body" bson:"body"`
	Verified    bool               `json:"verified" bson:"verified"`
	Approved    bool               `json:"approved" bson:"approved"`
	Helpful     int                `json:"helpful" bson:"helpful"`
	CreatedAt   time.Time          `json:"createdAt" bson:"createdAt"`
}

type CreateReviewRequest struct {
	ProductSlug string `json:"productSlug" binding:"required"`
	AuthorName  string `json:"authorName" binding:"required"`
	AuthorEmail string `json:"authorEmail" binding:"required,email"`
	Rating      int    `json:"rating" binding:"required,min=1,max=5"`
	Title       string `json:"title"`
	Body        string `json:"body" binding:"required"`
}

// ---- REFERRAL ----
type Referral struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	ReferrerCode string             `json:"referrerCode" bson:"referrerCode"`
	ReferrerEmail string            `json:"referrerEmail" bson:"referrerEmail"`
	ReferreeEmail string            `json:"referreeEmail" bson:"referreeEmail"`
	Status       string             `json:"status" bson:"status"` // pending, completed
	CreatedAt    time.Time          `json:"createdAt" bson:"createdAt"`
}

// SubscribeRequest with optional referral
type SubscribeRequest struct {
	Email        string `json:"email" binding:"required,email"`
	ReferralCode string `json:"referralCode"`
}
