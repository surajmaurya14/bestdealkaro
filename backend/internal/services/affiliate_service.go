package services

import (
	"errors"
	"fmt"
	"net/url"
	"regexp"
	"strings"

	"affiliate-platform/internal/config"
	"affiliate-platform/internal/models"
)

type AffiliateService struct {
	cfg *config.Config
}

func NewAffiliateService(cfg *config.Config) *AffiliateService {
	return &AffiliateService{cfg: cfg}
}

type Platform string

const (
	PlatformAmazon   Platform = "amazon"
	PlatformFlipkart Platform = "flipkart"
	PlatformMeesho   Platform = "meesho"
	PlatformMyntra   Platform = "myntra"
	PlatformUnknown  Platform = "unknown"
)

// DetectPlatform detects the e-commerce platform from URL
func (s *AffiliateService) DetectPlatform(rawURL string) Platform {
	u, err := url.Parse(rawURL)
	if err != nil {
		return PlatformUnknown
	}
	host := strings.ToLower(u.Hostname())

	switch {
	case strings.Contains(host, "amazon.in") || strings.Contains(host, "amazon.com"):
		return PlatformAmazon
	case strings.Contains(host, "flipkart.com"):
		return PlatformFlipkart
	case strings.Contains(host, "meesho.com"):
		return PlatformMeesho
	case strings.Contains(host, "myntra.com"):
		return PlatformMyntra
	default:
		return PlatformUnknown
	}
}

// ExtractProductID extracts the platform-specific product ID from URL
func (s *AffiliateService) ExtractProductID(rawURL string, platform Platform) (string, error) {
	u, err := url.Parse(rawURL)
	if err != nil {
		return "", err
	}

	switch platform {
	case PlatformAmazon:
		return extractAmazonASIN(u)
	case PlatformFlipkart:
		return extractFlipkartPID(u)
	case PlatformMeesho:
		return extractMeeshoProductID(u)
	case PlatformMyntra:
		return extractMyntraProductID(u)
	default:
		return "", errors.New("unsupported platform")
	}
}

// ConvertToAffiliate converts a product URL to an affiliate URL
func (s *AffiliateService) ConvertToAffiliate(rawURL string) (*models.ConvertURLResponse, error) {
	platform := s.DetectPlatform(rawURL)
	if platform == PlatformUnknown {
		return nil, errors.New("unsupported platform: URL must be from Amazon, Flipkart, Meesho, or Myntra")
	}

	productID, err := s.ExtractProductID(rawURL, platform)
	if err != nil {
		return nil, fmt.Errorf("could not extract product ID: %w", err)
	}

	affiliateURL, err := s.GenerateAffiliateURL(platform, productID, rawURL)
	if err != nil {
		return nil, err
	}

	return &models.ConvertURLResponse{
		Platform:     string(platform),
		ProductID:    productID,
		OriginalURL:  rawURL,
		AffiliateURL: affiliateURL,
	}, nil
}

// GenerateAffiliateURL generates an affiliate URL for the given platform and product
func (s *AffiliateService) GenerateAffiliateURL(platform Platform, productID, originalURL string) (string, error) {
	switch platform {
	case PlatformAmazon:
		if s.cfg.AmazonTag == "" {
			return originalURL, nil // return original if no tag configured
		}
		return fmt.Sprintf("https://www.amazon.in/dp/%s?tag=%s", productID, s.cfg.AmazonTag), nil

	case PlatformFlipkart:
		if s.cfg.FlipkartID == "" {
			return originalURL, nil
		}
		// Flipkart affiliate URL format
		encoded := url.QueryEscape(originalURL)
		return fmt.Sprintf("https://www.flipkart.com/affiliate/displayWidget?affExtParam1=%s&affid=%s&url=%s",
			productID, s.cfg.FlipkartID, encoded), nil

	case PlatformMeesho:
		if s.cfg.MeeshoID == "" {
			return originalURL, nil
		}
		// Meesho uses tracking links
		return fmt.Sprintf("https://meesho.com/p/%s?ref=%s", productID, s.cfg.MeeshoID), nil

	case PlatformMyntra:
		if s.cfg.MyntraID == "" {
			return originalURL, nil
		}
		// Myntra affiliate via their partner portal
		return fmt.Sprintf("https://www.myntra.com/%s?utm_source=affiliate&utm_medium=%s", productID, s.cfg.MyntraID), nil

	default:
		return "", errors.New("unsupported platform")
	}
}

// ---- Platform-specific ID extractors ----

var amazonASINRegex = regexp.MustCompile(`(?i)/(?:dp|gp/product|exec/obidos/ASIN)/([A-Z0-9]{10})`)

func extractAmazonASIN(u *url.URL) (string, error) {
	// Try regex on path
	matches := amazonASINRegex.FindStringSubmatch(u.Path)
	if len(matches) >= 2 {
		return matches[1], nil
	}
	// Try query param
	if asin := u.Query().Get("asin"); asin != "" {
		return asin, nil
	}
	return "", errors.New("could not find Amazon ASIN in URL")
}

func extractFlipkartPID(u *url.URL) (string, error) {
	// Flipkart: /product-name/p/ITME... or query ?pid=
	pid := u.Query().Get("pid")
	if pid != "" {
		return pid, nil
	}
	// Path: /some-product/p/ITEM123
	parts := strings.Split(u.Path, "/")
	for i, part := range parts {
		if part == "p" && i+1 < len(parts) {
			return parts[i+1], nil
		}
	}
	return "", errors.New("could not find Flipkart product ID")
}

func extractMeeshoProductID(u *url.URL) (string, error) {
	// Meesho: /product-name/p/123456789
	parts := strings.Split(strings.TrimPrefix(u.Path, "/"), "/")
	for i, part := range parts {
		if part == "p" && i+1 < len(parts) {
			return parts[i+1], nil
		}
	}
	// Fallback: last numeric segment
	for i := len(parts) - 1; i >= 0; i-- {
		if matched, _ := regexp.MatchString(`^\d+$`, parts[i]); matched {
			return parts[i], nil
		}
	}
	return "", errors.New("could not find Meesho product ID")
}

func extractMyntraProductID(u *url.URL) (string, error) {
	// Myntra: /brand/product/buy/12345678
	parts := strings.Split(strings.TrimPrefix(u.Path, "/"), "/")
	for i, part := range parts {
		if part == "buy" && i+1 < len(parts) {
			return parts[i+1], nil
		}
	}
	// Fallback: last numeric segment
	for i := len(parts) - 1; i >= 0; i-- {
		if matched, _ := regexp.MatchString(`^\d+$`, parts[i]); matched {
			return parts[i], nil
		}
	}
	return "", errors.New("could not find Myntra product ID")
}
