# Changelog

All notable changes to BestDealKaro are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] — First production release

The platform was built over three internal pre-release iterations and
hardened through three full audit passes before this v1. Every audit
finding has been resolved; the project builds clean, ships to Render via a
one-click Blueprint, and runs on MongoDB Atlas.

### Highlights

- **Catalogue & comparison.** Products with multi-platform affiliates
  (Amazon, Flipkart, Meesho, Myntra), live price comparison, side-by-side
  compare for up to 4 products, wishlist, recently-viewed, and 30-day
  price-history charts (real history captured by the cron, with a clearly
  labelled estimate fallback).
- **Discovery.** Search with autocomplete, category and brand pages,
  filterable trending deals, expert "Best of" SEO landing pages with FAQ
  Schema, blog with JSON-LD `Article` Schema, and a dynamic XML sitemap.
- **Engagement.** Email price-drop alerts (cron-driven), newsletter signup
  with HMAC-signed one-click unsubscribe (and `List-Unsubscribe` headers
  for Gmail / Outlook), reviews with moderation, referral code per user
  with a real cashback credit on signup.
- **Admin panel.** Dashboard with 8 stat cards and platform-click charts,
  CRUD for products / categories / coupons / blog / SEO pages, CSV bulk
  import with row-level error reporting, server-paginated subscriber list
  with prev/next, RFC-4180-quoted CSV exports, reviews moderation, URL
  converter that detects platform and builds the affiliate URL.
- **Auth.** JWT auth (7-day token), bcrypt password hashing, lowercased
  emails, referral-code lookup with retry, sparse unique index on
  `users.referralCode`, per-endpoint rate limits (login 10/min/IP,
  register 5/min/IP) on top of the global 200/min budget.

### Security posture

- **Fail-fast in production** if `JWT_SECRET` is shorter than 32 chars or
  `MONGO_URI` is unset.
- **CORS** with `Vary: Origin`, credentials only for matched origins,
  explicit rejection of unknown OPTIONS preflights, plus
  `X-Requested-With` / `X-Cron-Secret` in the allowed headers.
- **HTTP security headers** (`X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`) on every response, set by both
  the API and `next.config.js`.
- **HTML sanitisation** via `frontend/lib/sanitize.ts` — admin-authored
  blog and SEO-page content runs through a strict allowlist before
  `dangerouslySetInnerHTML`, neutralising `<script>`, `<iframe>`, inline
  `on*` handlers and `javascript:` URLs.
- **Auth-protected user data.** `GET /api/v1/price-alerts` is JWT-gated
  and scopes results to the caller's stored email (no more email-guess
  enumeration). The unsubscribe link uses an HMAC token derived from the
  email + JWT secret — no shared token store needed.
- **Constant-time secret comparison** on the `/internal/check-price-alerts`
  cron endpoint.
- **10 MB body cap** on every request to defend bulk-import handlers
  against memory exhaustion.
- **Constrained Next.js image hosts** — explicit allow-list of trusted
  CDNs (no `**` catch-all).
- **No stack traces leak** to clients; the custom `Recovery` middleware
  catches panics, logs them with zap, and emits a generic 500 JSON.

### Reliability

- All background goroutines (click tracking, newsletter signup, coupon-
  usage increments, price-history writes, alert emails) run with
  `context.Background()`, so they survive after the HTTP handler returns.
- MongoDB cursors close via `defer` in every repository method.
- Connection pool tuned for MongoDB Atlas M0 (max 10 connections).
- Health endpoints: `/health` (cheap, no DB hit) and `/ready` (pings
  Mongo) — wired to the Render health-check path.

### Data integrity

- Product slugs auto-dedupe on collision (`-2`, `-3`, …) and `Update`
  rejects slug clashes with a friendly 409.
- Category, blog, SEO-page, and product `UpdatedAt` stamps on every
  write.
- Reviews resolve and persist `productId` from the slug, return 409 on
  duplicates rather than silently swallowing them.
- Subscribe is a single-roundtrip upsert that reactivates a previously-
  unsubscribed address.

### Hosting

- One-click Render deploy via `render.yaml` (Blueprint):
  - `bestdealkaro-api` (Go web service)
  - `bestdealkaro-web` (Next.js web service)
  - `bestdealkaro-price-alert-cron` (every 30 min, hits the protected
    cron endpoint with the shared secret)
- MongoDB Atlas (M0 free tier works for launch).
- Render terminates TLS — no nginx / certbot in the stack.
- Full setup, custom-domain, and scaling notes in `RENDER-DEPLOY.md`.

### What is intentionally NOT in v1.0.0

- **Automated test suite.** No `go test` files yet; the audits caught
  what tests would have. A test pass is the natural v1.1.
- **Sentry / APM** wiring. Render's built-in logs cover v1.
- **Content-Security-Policy header.** Not set until we know which inline
  scripts we actually need.
- **Redis-backed cache.** The in-process cache is fine for a single API
  instance on Render Starter; swap in Redis when scaling horizontally.

[1.0.0]: https://github.com/surajmaurya14/bestdealkaro/releases/tag/v1.0.0
