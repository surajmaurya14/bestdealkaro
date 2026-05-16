package services

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net"
	"net/smtp"
	"net/url"
	"strings"

	"affiliate-platform/internal/config"
)

type EmailService struct {
	cfg *config.Config
}

func NewEmailService(cfg *config.Config) *EmailService {
	return &EmailService{cfg: cfg}
}

// Enabled returns true when SMTP is configured
func (s *EmailService) Enabled() bool {
	return s.cfg.SMTPHost != "" && s.cfg.SMTPUser != ""
}

// UnsubscribeURL builds a one-click HMAC-signed unsubscribe link. Must match
// the verification performed by AnalyticsService.Unsubscribe.
func (s *EmailService) UnsubscribeURL(toEmail string) string {
	email := strings.ToLower(strings.TrimSpace(toEmail))
	mac := hmac.New(sha256.New, []byte(s.cfg.JWTSecret))
	mac.Write([]byte(email))
	token := hex.EncodeToString(mac.Sum(nil))
	return fmt.Sprintf("%s/unsubscribe?email=%s&token=%s",
		strings.TrimRight(s.cfg.SiteURL, "/"),
		url.QueryEscape(email),
		token,
	)
}

func (s *EmailService) send(to, subject, htmlBody string) error {
	if !s.Enabled() {
		// Log to stdout so admin can see it even without SMTP configured
		fmt.Printf("[EMAIL] To: %s | Subject: %s\n", to, subject)
		return nil
	}

	auth := smtp.PlainAuth("", s.cfg.SMTPUser, s.cfg.SMTPPass, s.cfg.SMTPHost)
	addr := net.JoinHostPort(s.cfg.SMTPHost, s.cfg.SMTPPort)

	// List-Unsubscribe header gives Gmail/Outlook a native unsubscribe button
	// next to the From line.
	listUnsub := s.UnsubscribeURL(to)
	msg := strings.Join([]string{
		"MIME-Version: 1.0",
		"Content-Type: text/html; charset=UTF-8",
		fmt.Sprintf("From: %s <%s>", s.cfg.SiteName, s.cfg.SMTPFrom),
		fmt.Sprintf("To: %s", to),
		fmt.Sprintf("Subject: %s", subject),
		fmt.Sprintf("List-Unsubscribe: <%s>", listUnsub),
		"List-Unsubscribe-Post: List-Unsubscribe=One-Click",
		"",
		htmlBody,
	}, "\r\n")

	return smtp.SendMail(addr, auth, s.cfg.SMTPFrom, []string{to}, []byte(msg))
}

// SendPriceAlert sends a price drop notification email
func (s *EmailService) SendPriceAlert(to, productName, platform string, currentPrice, targetPrice float64, productURL string) error {
	subject := fmt.Sprintf("🔔 Price Drop Alert: %s is now ₹%.0f!", productName, currentPrice)

	body := fmt.Sprintf(`<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: Arial, sans-serif; background: #f9fafb; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #f97316, #ef4444); padding: 32px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 900;">🔔 Price Drop Alert!</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 15px;">Good news — the price has dropped!</p>
    </div>

    <!-- Body -->
    <div style="padding: 32px;">
      <h2 style="color: #111827; font-size: 20px; margin: 0 0 8px;">%s</h2>
      <p style="color: #6b7280; font-size: 14px; margin: 0 0 24px;">Available on %s</p>

      <div style="background: #f0fdf4; border: 2px solid #86efac; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 28px;">
        <p style="color: #16a34a; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px; font-weight: 700;">Current Price</p>
        <p style="color: #15803d; font-size: 42px; font-weight: 900; margin: 0;">₹%.0f</p>
        %s
      </div>

      <div style="text-align: center; margin-bottom: 28px;">
        <a href="%s" style="display: inline-block; background: linear-gradient(135deg, #f97316, #ef4444); color: white; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: 900; font-size: 16px;">
          🛒 Buy Now →
        </a>
      </div>

      <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
        You set a price alert on <strong>BestDealKaro</strong>. Prices may change quickly.<br>
        <a href="%s/price-alert" style="color: #f97316;">Manage your alerts</a> ·
        <a href="%s" style="color: #9ca3af;">Unsubscribe</a>
      </p>
    </div>

    <!-- Footer -->
    <div style="background: #f9fafb; padding: 20px 32px; border-top: 1px solid #f3f4f6; text-align: center;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">
        © %s · <a href="%s" style="color: #f97316; text-decoration: none;">BestDealKaro</a> · India's Smartest Deals Platform
      </p>
    </div>
  </div>
</body>
</html>`,
		productName,
		platform,
		currentPrice,
		func() string {
			if targetPrice > 0 {
				return fmt.Sprintf(`<p style="color: #6b7280; font-size: 13px; margin: 8px 0 0;">Your target was <strong>₹%.0f</strong></p>`, targetPrice)
			}
			return ""
		}(),
		productURL,
		s.cfg.SiteURL,
		s.UnsubscribeURL(to),
		s.cfg.SiteName,
		s.cfg.SiteURL,
	)

	return s.send(to, subject, body)
}

// SendWelcome sends a welcome email on registration
func (s *EmailService) SendWelcome(to, name string) error {
	subject := fmt.Sprintf("Welcome to %s, %s! 🎉", s.cfg.SiteName, name)
	body := fmt.Sprintf(`<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background: #f9fafb; margin: 0; padding: 0;">
  <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #f97316, #ef4444); padding: 40px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 900;">Welcome, %s! 🎉</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 12px 0 0; font-size: 16px;">You're now on India's smartest deals platform</p>
    </div>
    <div style="padding: 36px;">
      <p style="color: #374151; font-size: 15px; line-height: 1.7;">Here's what you can do on <strong>BestDealKaro</strong>:</p>
      <div style="display: grid; gap: 12px; margin: 20px 0;">
        %s
      </div>
      <div style="text-align: center; margin-top: 32px;">
        <a href="%s" style="display: inline-block; background: linear-gradient(135deg, #f97316, #ef4444); color: white; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: 900; font-size: 15px;">Start Saving →</a>
      </div>
    </div>
    <div style="background: #f9fafb; padding: 20px 32px; border-top: 1px solid #f3f4f6; text-align: center;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">
        © %s · BestDealKaro · <a href="%s" style="color: #9ca3af;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`,
		name,
		func() string {
			items := []struct{ icon, text string }{
				{"🏷️", "Find & copy exclusive coupon codes instantly"},
				{"🔔", "Set price drop alerts for any product"},
				{"⚖️", "Compare prices across Amazon, Flipkart, Meesho & Myntra"},
				{"❤️", "Save products to your wishlist"},
			}
			var sb strings.Builder
			for _, it := range items {
				sb.WriteString(fmt.Sprintf(`<div style="background: #f9fafb; border-radius: 10px; padding: 14px 18px; display: flex; align-items: center; gap: 12px;"><span style="font-size: 22px;">%s</span><span style="color: #374151; font-size: 14px;">%s</span></div>`, it.icon, it.text))
			}
			return sb.String()
		}(),
		s.cfg.SiteURL,
		s.cfg.SiteName,
		s.UnsubscribeURL(to),
	)
	return s.send(to, subject, body)
}

// SendNewsletterConfirmation sends a welcome to newsletter subscribers
func (s *EmailService) SendNewsletterConfirmation(to string) error {
	subject := fmt.Sprintf("You're subscribed to %s deals! 🎉", s.cfg.SiteName)
	body := fmt.Sprintf(`<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; background: #f9fafb; margin: 0; padding: 40px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; padding: 40px; text-align: center; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
    <div style="font-size: 48px; margin-bottom: 16px;">🎉</div>
    <h1 style="color: #111827; font-size: 24px; font-weight: 900; margin: 0 0 12px;">You're in!</h1>
    <p style="color: #6b7280; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
      You'll now receive the best deals, exclusive coupon codes, and price drop alerts from <strong>%s</strong> directly in your inbox.
    </p>
    <a href="%s/deals" style="display: inline-block; background: linear-gradient(135deg, #f97316, #ef4444); color: white; text-decoration: none; padding: 14px 36px; border-radius: 10px; font-weight: 900;">See Today's Deals →</a>
    <p style="color: #9ca3af; font-size: 12px; margin: 24px 0 0;">
      Changed your mind? <a href="%s" style="color: #9ca3af; text-decoration: underline;">Unsubscribe</a> in one click.
    </p>
  </div>
</body>
</html>`, s.cfg.SiteName, s.cfg.SiteURL, s.UnsubscribeURL(to))
	return s.send(to, subject, body)
}
