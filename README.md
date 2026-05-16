# BestDealKaro

> **v1.0.0 — production release.** Three audit passes, zero known issues,
> green builds. See [CHANGELOG.md](./CHANGELOG.md) for the full feature
> and hardening list.

India's affiliate marketing & price-comparison platform. Compare prices
across Amazon, Flipkart, Meesho and Myntra; collect coupons; subscribe
to price-drop alerts; manage everything from an admin panel.

## Tech stack

- **Backend**: Go 1.21 + Gin + MongoDB driver
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind
- **Hosting**: Render (web services + cron) + MongoDB Atlas. Render
  terminates TLS — no nginx / certbot / VM required.

## Features

**Customer surface**

- Home with hero carousel, deal ticker, trending tabs
- Product pages with multi-platform price comparison, MRP / discount,
  30-day price history, JSON-LD `Product` + `Offer` rich-results
- Live search with autocomplete; category, brand, "Best of" SEO landing
  pages with FAQ Schema
- Side-by-side compare for up to 4 products
- Wishlist (localStorage), recently viewed, quick view modal
- Coupons (verified, copy-to-clipboard, expiry-aware)
- Email price-drop alerts (cron-driven), reviews with moderation
- Newsletter with one-click unsubscribe (HMAC-signed links +
  `List-Unsubscribe` headers for Gmail / Outlook)
- Per-user referral code with real cashback credit on signup
- Dark / light mode, cookie consent, sticky buy button, app banner

**SEO**

- Dynamic XML sitemap (products, categories, blog, SEO pages, brands)
- `robots.txt` with crawl-delay rules
- JSON-LD: `Product`, `Article`, `BreadcrumbList`, `FAQPage`, `ItemList`
- Open Graph tags, canonical URLs, meta titles & descriptions

**Admin panel**

- Dashboard with 8 stat cards and platform-click bar chart
- CRUD for products / categories / coupons / blog / SEO pages
- CSV bulk import with row-level error reporting
- Server-paginated subscriber list with prev / next
- Reviews moderation
- URL converter that detects platform and emits the affiliate URL
- RFC 4180-quoted CSV exports

**Backend**

- 70+ REST endpoints, JWT auth (7-day token)
- Per-endpoint rate limits (login 10/min/IP, register 5/min/IP) on top of
  a global 200/min budget
- 10 MB body cap on every request
- In-process cache with TTL + pattern-based invalidation
- All cursors close via `defer`; background work uses
  `context.Background()` so it survives request cancellation
- HTML sanitiser for admin-authored content (no XSS via blog / SEO body)
- Constant-time secret comparison on the cron endpoint
- Health (`/health`) and readiness (`/ready`) endpoints

## Local development

```bash
cp .env.example .env   # fill in MONGO_URI (Atlas) and JWT_SECRET
docker compose up --build
# → frontend on http://localhost:3000
# → API on     http://localhost:8080
```

Or run each service natively:

```bash
# Backend
cd backend
go mod tidy
go build ./...
go vet ./...
go run ./cmd/main.go

# Frontend
cd frontend
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

## Deployment

Production runs on **Render** with **MongoDB Atlas** for storage.
A `render.yaml` Blueprint provisions all three services in one click:

- `bestdealkaro-api` — Go web service
- `bestdealkaro-web` — Next.js web service
- `bestdealkaro-price-alert-cron` — every 30 min, hits the protected
  cron endpoint with the shared secret

Full step-by-step guide (Blueprint, env vars, custom domains, admin
seeding, scaling) lives in **[RENDER-DEPLOY.md](./RENDER-DEPLOY.md)**.

## Repository layout

```
bestdealskaro/
├── backend/                # Go API (Gin)
│   ├── cmd/main.go         # entry point — all routes wired here
│   └── internal/
│       ├── config/         # env loading; fails fast in prod
│       ├── handlers/       # gin handlers, request shaping
│       ├── middleware/     # CORS, security headers, rate limit,
│       │                   # body cap, JWT auth, recovery
│       ├── models/         # DTOs + domain structs
│       ├── repositories/   # MongoDB data access
│       └── services/       # business logic, cache, email, auth
├── frontend/               # Next.js 14 app (App Router)
│   ├── app/                # routes
│   ├── components/         # UI / admin / affiliate / seo
│   ├── lib/                # api client, auth, sanitize
│   └── types/              # shared TypeScript types
├── scripts/
│   ├── render-cron/        # tiny Docker image used by Render Cron Job
│   ├── create-admin.sh     # local admin-user helper
│   ├── generate_seed.py    # seed-data generator
│   └── seed_seo_pages.js   # SEO landing-page seeds (mongosh)
├── docker-compose.yml      # local-dev stack (no nginx — Render does TLS)
├── render.yaml             # Render Blueprint (one-click deploy)
├── RENDER-DEPLOY.md        # full deployment guide
├── CLAUDE.md               # AI-assistant operating notes
└── CHANGELOG.md            # versioned change history
```

## Status

- ✅ `go build ./...` clean
- ✅ `go vet ./...` clean
- ✅ `tsc --noEmit` clean
- ✅ `next build` clean — all 41 routes generated
- ✅ Three audit passes (initial / contract / privacy & compliance) closed
- 🟡 No automated test suite yet — natural v1.1 follow-up
