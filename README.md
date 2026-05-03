# BestDealKaro — v1.0.0 Production Platform

> **First audited production release.** See [CHANGELOG.md](./CHANGELOG.md)
> for the full list of fixes and additions in this version.

India's #1 Affiliate Marketing & Price Comparison Platform

## 🏗️ Tech Stack

- **Backend**: Go 1.21 + Gin + MongoDB
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Hosting**: Render (web services + cron) + MongoDB Atlas. TLS, routing,
  and cron scheduling are handled by Render — no nginx/certbot/VM required.

## ✅ Features Checklist

### Frontend
- [x] Home page with hero carousel, deal ticker, trending deals
- [x] Product pages with price comparison (Amazon, Flipkart, Meesho, Myntra)
- [x] Live search with autocomplete suggestions
- [x] Category, brand & SEO landing pages
- [x] Compare up to 4 products side-by-side
- [x] Wishlist (localStorage)
- [x] Recently viewed products
- [x] Price history chart
- [x] Price drop alerts (email)
- [x] Coupons & promo codes with copy-to-clipboard
- [x] Cashback information pages
- [x] Blog with categories, tags, author, read time
- [x] Store pages (Amazon, Flipkart, Meesho, Myntra)
- [x] Newsletter signup
- [x] Dark/light mode
- [x] Cookie consent
- [x] Back to top button
- [x] Quick view modal
- [x] Sticky buy button on product pages
- [x] Share button
- [x] App download banner

### SEO
- [x] Dynamic XML sitemap (products, categories, blog, SEO pages, brands)
- [x] robots.txt with crawl-delay rules
- [x] JSON-LD Schema (Product, Article, BreadcrumbList, FAQPage)
- [x] Open Graph tags on all pages
- [x] Canonical URLs
- [x] Meta titles & descriptions

### Admin Panel
- [x] Dashboard with 8 stat cards (products, categories, clicks, subscribers, coupons, blogs, alerts)
- [x] Platform click analytics with visual bars
- [x] Top clicked products
- [x] Products CRUD with bulk import
- [x] Categories CRUD
- [x] SEO Pages CRUD with FAQ manager and product overrides
- [x] Coupons CRUD with expiry management
- [x] Blog Posts CRUD with rich form (author, read time, cover image, related products)
- [x] Subscriber list with search
- [x] URL Converter (Amazon/Flipkart/Meesho/Myntra → Affiliate)

### Backend
- [x] RESTful API (70+ endpoints)
- [x] JWT Authentication
- [x] Rate limiting (200 req/min)
- [x] Memory cache with TTL
- [x] MongoDB indexes for all collections
- [x] Price alert storage & management
- [x] Search suggestions (autocomplete)
- [x] Click event tracking with aggregation
- [x] Affiliate URL conversion for 4 platforms

## ✅ Local Development & Validation

```bash
# Backend (Go 1.21+)
cd backend
go mod tidy
go vet ./...
go build ./...

# Frontend (Node 20+)
cd ../frontend
npm install
npm run typecheck
npm run lint
npm run build
```

## 🩺 Health & Readiness Endpoints

- `GET /health` — cheap liveness check (no DB hit). Used by Docker.
- `GET /ready` — pings MongoDB; returns 503 if the DB is unreachable. Use this
  for load-balancer readiness probes.
- `GET /api/v1/auth/me` — authenticated profile lookup; the SPA uses this to
  refresh wallet/referral fields rather than trusting stale localStorage.

## 🚀 Deployment

Production deploys run on **Render** with **MongoDB Atlas** for storage. The
full step-by-step guide (Blueprint setup, env vars, custom domains, admin
seeding, scaling notes) lives in **[RENDER-DEPLOY.md](./RENDER-DEPLOY.md)**.

The repo includes a `render.yaml` Blueprint that provisions all three Render
services (`bestdealkaro-api`, `bestdealkaro-web`, `bestdealkaro-price-alert-cron`)
in one click.

### Local development

```bash
cp .env.example .env   # fill in MONGO_URI (Atlas), JWT_SECRET, etc.
docker compose up --build
# → frontend on http://localhost:3000
# → API on     http://localhost:8080
```

### Admin panel
Browse to `/admin/login`. To create the first admin user, see the
"Creating the admin user" section of `RENDER-DEPLOY.md`.

## 📂 Structure
```
bestdealskaro/
├── backend/             # Go API (Gin)
│   ├── cmd/             # main.go entry point
│   └── internal/        # config, handlers, middleware, models, repositories, services
├── frontend/            # Next.js 14 app
│   ├── app/             # routes (App Router)
│   ├── components/      # UI components
│   ├── lib/             # api client, auth helpers
│   └── types/           # shared TypeScript types
├── scripts/
│   ├── render-cron/     # tiny Docker image used by Render Cron Job
│   ├── create-admin.sh  # local admin-user helper
│   ├── generate_seed.py # seed data generator
│   └── seed_seo_pages.js
├── docker-compose.yml   # local-dev stack (no nginx — Render provides TLS)
├── render.yaml          # Render Blueprint (one-click deploy)
├── RENDER-DEPLOY.md     # full deployment guide
└── CHANGELOG.md
```
