package main

import (
	"context"
	"crypto/subtle"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"affiliate-platform/internal/config"
	"affiliate-platform/internal/handlers"
	"affiliate-platform/internal/middleware"
	"affiliate-platform/internal/repositories"
	"affiliate-platform/internal/services"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg := config.Load()

	db, err := repositories.NewMongoDB(cfg.MongoURI, cfg.MongoDB)
	if err != nil {
		log.Fatalf("Failed to connect MongoDB: %v", err)
	}
	defer db.Disconnect()

	if err := db.CreateIndexes(context.Background()); err != nil {
		log.Printf("Warning: index creation: %v", err)
	}

	cache := services.NewMemoryCache()

	// Repositories
	productRepo := repositories.NewProductRepository(db.Client, cfg.MongoDB)
	categoryRepo := repositories.NewCategoryRepository(db.Client, cfg.MongoDB)
	userRepo := repositories.NewUserRepository(db.Client, cfg.MongoDB)
	seoPageRepo := repositories.NewSEOPageRepository(db.Client, cfg.MongoDB)
	analyticsRepo := repositories.NewAnalyticsRepository(db.Client, cfg.MongoDB)
	couponRepo := repositories.NewCouponRepository(db.Client, cfg.MongoDB)
	blogRepo := repositories.NewBlogRepository(db.Client, cfg.MongoDB)
	alertRepo := repositories.NewPriceAlertRepository(db.Client, cfg.MongoDB)
	reviewRepo := repositories.NewReviewRepository(db.Client.Database(cfg.MongoDB))

	// Services
	productSvc := services.NewProductService(productRepo, cache)
	categorySvc := services.NewCategoryService(categoryRepo, cache)
	authSvc := services.NewAuthService(userRepo, cfg.JWTSecret)
	affiliateSvc := services.NewAffiliateService(cfg)
	seoPageSvc := services.NewSEOPageService(seoPageRepo, productRepo, cache)
	analyticsSvc := services.NewAnalyticsService(analyticsRepo, productRepo, categoryRepo, seoPageRepo, alertRepo, couponRepo, blogRepo, cfg.JWTSecret)

	emailSvc := services.NewEmailService(cfg)

	// Handlers
	productHandler := handlers.NewProductHandler(productSvc)
	categoryHandler := handlers.NewCategoryHandler(categorySvc)
	authHandler := handlers.NewAuthHandler(authSvc, emailSvc, userRepo)
	affiliateHandler := handlers.NewAffiliateHandler(affiliateSvc, productSvc)
	adminHandler := handlers.NewAdminHandler(productSvc, categorySvc, affiliateSvc, seoPageSvc, analyticsSvc, alertRepo)
	seoPageHandler := handlers.NewSEOPageHandler(seoPageSvc)
	analyticsHandler := handlers.NewAnalyticsHandler(analyticsSvc, alertRepo, productSvc, productRepo, emailSvc, userRepo)
	couponHandler := handlers.NewCouponHandler(couponRepo)
	blogHandler := handlers.NewBlogHandler(blogRepo)
	reviewHandler := handlers.NewReviewHandler(reviewRepo, productSvc)

	if cfg.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	r.Use(middleware.Recovery())
	r.Use(middleware.Logger())
	r.Use(middleware.CORS(cfg.AllowedOrigins))
	r.Use(middleware.SecurityHeaders())
	// 10MB body cap — admin bulk imports of a few thousand rows fit comfortably
	// inside this; anything larger is almost certainly an attack.
	r.Use(middleware.MaxBodySize(10 << 20))
	r.Use(middleware.RateLimit(200, time.Minute))

	// Strict per-IP budgets for credential endpoints — defends against
	// password brute-force and signup flooding.
	authLoginLimit := middleware.RateLimit(10, time.Minute)
	authRegisterLimit := middleware.RateLimit(5, time.Minute)

	api := r.Group("/api/v1")
	{
		// Products
		api.GET("/products", productHandler.List)
		api.GET("/products/featured", productHandler.Featured)
		api.GET("/products/search", productHandler.Search)
		api.GET("/products/compare", productHandler.Compare)
		api.GET("/products/by-ids", productHandler.ByIDs)
		api.GET("/products/:slug", productHandler.GetBySlug)
		api.GET("/products/:slug/related", productHandler.Related)

		// Search suggestions (autocomplete)
		api.GET("/search/suggestions", handlers.SearchSuggestions(productSvc, categorySvc))

		// Categories
		api.GET("/categories", categoryHandler.List)
		api.GET("/categories/:slug", categoryHandler.GetBySlug)
		api.GET("/categories/:slug/products", productHandler.ByCategory)
		api.GET("/categories/:slug/brands", productHandler.BrandsByCategory)

		// SEO Pages
		api.GET("/seo-pages", seoPageHandler.List)
		api.GET("/seo-pages/:slug", seoPageHandler.GetBySlug)

		// Coupons (public)
		api.GET("/coupons", couponHandler.List)
		api.GET("/coupons/:id", couponHandler.Get)
		api.POST("/coupons/:id/track", couponHandler.TrackUsage)

		// Blog (public)
		api.GET("/blog", blogHandler.List)
		api.GET("/blog/featured", blogHandler.Featured)
		api.GET("/blog/:slug", blogHandler.GetBySlug)

		// Reviews
		api.POST("/reviews", reviewHandler.Create)
		api.GET("/reviews", reviewHandler.ListByProduct)
		api.POST("/reviews/:id/helpful", reviewHandler.MarkHelpful)

		// Analytics / engagement
		api.POST("/track/click", analyticsHandler.TrackClick)
		api.POST("/subscribe", analyticsHandler.Subscribe)
		api.GET("/unsubscribe", analyticsHandler.Unsubscribe)
		api.POST("/unsubscribe", analyticsHandler.Unsubscribe)
		api.POST("/price-alert", analyticsHandler.SetPriceAlert)
		// User-scoped: requires JWT, returns alerts for the user's stored email.
		// The old "?email=..." form leaked alerts to anyone who guessed an
		// email so it has been retired.
		api.GET("/price-alerts", middleware.JWTAuth(cfg.JWTSecret), analyticsHandler.GetMyAlerts)

		// Auth — strict rate limits to deter credential stuffing / spam signups.
		auth := api.Group("/auth")
		auth.POST("/login", authLoginLimit, authHandler.Login)
		auth.POST("/register", authRegisterLimit, authHandler.Register)
		// Authenticated profile lookup — used by the SPA to refresh stale localStorage state.
		auth.GET("/me", middleware.JWTAuth(cfg.JWTSecret), authHandler.Me)

		// Admin (JWT + role=admin)
		admin := api.Group("/admin")
		admin.Use(middleware.JWTAuth(cfg.JWTSecret))
		admin.Use(middleware.RequireRole("admin"))
		{
			admin.GET("/dashboard", adminHandler.Dashboard)

			// Products
			admin.GET("/products", adminHandler.ListProducts)
			admin.GET("/products/:id", adminHandler.GetProduct)
			admin.POST("/products", adminHandler.CreateProduct)
			admin.PUT("/products/:id", adminHandler.UpdateProduct)
			admin.DELETE("/products/:id", adminHandler.DeleteProduct)
			admin.PATCH("/products/:id/toggle", adminHandler.ToggleProduct)
			admin.PATCH("/products/:id/featured", adminHandler.ToggleFeatured)
			admin.POST("/products/bulk-import", adminHandler.BulkImport)

			// Categories
			admin.GET("/categories", adminHandler.ListCategories)
			admin.POST("/categories", adminHandler.CreateCategory)
			admin.PUT("/categories/:id", adminHandler.UpdateCategory)
			admin.DELETE("/categories/:id", adminHandler.DeleteCategory)

			// SEO Pages
			admin.GET("/seo-pages", adminHandler.ListSEOPages)
			admin.POST("/seo-pages", adminHandler.CreateSEOPage)
			admin.PUT("/seo-pages/:id", adminHandler.UpdateSEOPage)
			admin.DELETE("/seo-pages/:id", adminHandler.DeleteSEOPage)

			// Coupons
			admin.GET("/coupons", couponHandler.AdminList)
			admin.POST("/coupons", couponHandler.AdminCreate)
			admin.PUT("/coupons/:id", couponHandler.AdminUpdate)
			admin.DELETE("/coupons/:id", couponHandler.AdminDelete)

			// Blog
			admin.GET("/blog", blogHandler.AdminList)
			admin.POST("/blog", blogHandler.AdminCreate)
			admin.PUT("/blog/:id", blogHandler.AdminUpdate)
			admin.DELETE("/blog/:id", blogHandler.AdminDelete)

			// Affiliate
			admin.POST("/affiliate/convert", affiliateHandler.ConvertURL)

			// Reviews moderation
			admin.GET("/reviews", reviewHandler.AdminList)
			admin.PATCH("/reviews/:id/approve", reviewHandler.AdminApprove)
			admin.DELETE("/reviews/:id", reviewHandler.AdminDelete)

			// Analytics
			admin.GET("/analytics/clicks", adminHandler.ClickAnalytics)
			admin.GET("/analytics/subscribers", adminHandler.ListSubscribers)
			admin.GET("/analytics/price-alerts", adminHandler.ListPriceAlerts)
			admin.DELETE("/analytics/price-alerts", adminHandler.DeleteAlertsByEmail)
		}
	}

	r.GET("/health", func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"time":    time.Now(),
			"version": config.Version,
			"env":     cfg.Env,
		})
	})

	// Deep health check — pings the database. Used for load-balancer
	// readiness probes and automated monitoring.
	r.GET("/ready", func(c *gin.Context) {
		c.Header("Cache-Control", "no-store")
		if err := db.Ping(c.Request.Context()); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"status":  "degraded",
				"error":   "database unreachable",
				"version": config.Version,
			})
			return
		}
		c.JSON(http.StatusOK, gin.H{
			"status":   "ready",
			"version":  config.Version,
			"database": "ok",
		})
	})

	// Internal cron endpoint — protected by header secret. Comparison is
	// constant-time to avoid leaking the secret via response-time analysis.
	r.POST("/internal/check-price-alerts", func(c *gin.Context) {
		if cfg.CronSecret == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "cron not configured"})
			return
		}
		got := c.GetHeader("X-Cron-Secret")
		if subtle.ConstantTimeCompare([]byte(got), []byte(cfg.CronSecret)) != 1 {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		analyticsHandler.CheckPriceAlerts(c)
	})

	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	go func() {
		log.Printf("🚀 BestDealKaro API running on port %s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	srv.Shutdown(ctx)
}
