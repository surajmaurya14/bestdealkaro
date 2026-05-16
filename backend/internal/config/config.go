package config

import (
	"log"
	"os"
	"strings"
)

const (
	insecureJWTDefault = "change-this-secret-in-production"
	// Build version reported by /health
	Version = "1.0.2"
)

type Config struct {
	Env            string
	Port           string
	MongoURI       string
	MongoDB        string
	JWTSecret      string
	CronSecret     string
	AllowedOrigins []string
	AmazonTag      string
	FlipkartID     string
	MeeshoID       string
	MyntraID       string
	// SMTP Email
	SMTPHost string
	SMTPPort string
	SMTPUser string
	SMTPPass string
	SMTPFrom string
	SiteURL  string
	SiteName string
}

// Load reads configuration from environment variables.
// In production, missing or insecure JWT_SECRET / MONGO_URI are fatal so we
// fail at startup rather than serve insecure traffic.
func Load() *Config {
	env := getEnv("ENV", "development")
	jwtSecret := getEnv("JWT_SECRET", insecureJWTDefault)
	mongoURI := getEnv("MONGO_URI", "mongodb://localhost:27017")

	if env == "production" {
		if jwtSecret == insecureJWTDefault || len(jwtSecret) < 32 {
			log.Fatalf("FATAL: JWT_SECRET must be set to a strong random value (≥32 chars) in production. Generate one with: openssl rand -hex 32")
		}
		if mongoURI == "mongodb://localhost:27017" {
			log.Fatalf("FATAL: MONGO_URI must be set in production")
		}
	}

	origins := strings.Split(getEnv("ALLOWED_ORIGINS", "http://localhost:3000"), ",")
	for i, o := range origins {
		origins[i] = strings.TrimSpace(o)
	}

	return &Config{
		Env:            env,
		Port:           getEnv("PORT", "8080"),
		MongoURI:       mongoURI,
		MongoDB:        getEnv("MONGO_DB", "affiliate_platform"),
		JWTSecret:      jwtSecret,
		CronSecret:     os.Getenv("CRON_SECRET"),
		AllowedOrigins: origins,
		AmazonTag:      getEnv("AMAZON_TAG", ""),
		FlipkartID:     getEnv("FLIPKART_ID", ""),
		MeeshoID:       getEnv("MEESHO_ID", ""),
		MyntraID:       getEnv("MYNTRA_ID", ""),
		SMTPHost:       getEnv("SMTP_HOST", ""),
		SMTPPort:       getEnv("SMTP_PORT", "587"),
		SMTPUser:       getEnv("SMTP_USER", ""),
		SMTPPass:       getEnv("SMTP_PASS", ""),
		SMTPFrom:       getEnv("SMTP_FROM", "noreply@bestdealkaro.com"),
		SiteURL:        getEnv("NEXT_PUBLIC_SITE_URL", "https://bestdealkaro.com"),
		SiteName:       getEnv("SITE_NAME", "BestDealKaro"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
