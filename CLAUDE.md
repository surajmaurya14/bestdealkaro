# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

BestDealKaro — affiliate / price-comparison platform for India. Compares Amazon, Flipkart, Meesho, Myntra. Go API + Next.js frontend. Production runs on **Render** (web services + cron) with **MongoDB Atlas**; deployment details in `RENDER-DEPLOY.md` and `render.yaml`. See `CHANGELOG.md` for the v1.0.0 baseline (the previous "v7"/"v8" labels were internal drafts).

## Common commands

### Backend (Go 1.21, in `backend/`)

```bash
cd backend
go mod tidy             # sync go.sum after editing go.mod
go build ./...          # compile everything
go vet ./...            # static checks — runs clean on a healthy tree
go build ./cmd/main.go  # build the server binary directly
go test ./...           # currently no tests; placeholder
```

### Frontend (Node 20, Next.js 14, in `frontend/`)

```bash
cd frontend
npm install
npm run dev             # next dev (localhost:3000)
npm run typecheck       # tsc --noEmit  ← run this after model/type changes
npm run lint            # next lint
npm run build           # production build (writes .next/standalone)
```

### Docker / full-stack (from repo root)

```bash
make dev                # docker compose up --build (local backend + frontend)
make up                 # detached
make logs / make logs-api / make logs-web
make seed-seo           # mongosh "$MONGO_URI" scripts/seed_seo_pages.js
```

Production deploys are handled by Render via the `render.yaml` Blueprint —
do not run docker-compose against prod. See `RENDER-DEPLOY.md`.

## Architecture

### Layered Go service

```
cmd/main.go           wires everything: config → mongo → cache → repos → services → handlers → routes
internal/config       env-var loading; FAILS FAST in production if JWT_SECRET / MONGO_URI not set
internal/repositories thin Mongo data access; one repo per collection
internal/services     business logic, in-memory cache invalidation, slug generation, JWT, email
internal/handlers     gin handlers, request/response shaping; never talk to mongo directly
internal/middleware   Logger / Recovery / CORS / SecurityHeaders / RateLimit / JWTAuth / RequireRole
internal/models       all DTOs + domain structs (Product, Category, SEOPage, PriceAlert, Coupon, Blog, Review, User)
```

Routes live in **one place only**: `cmd/main.go`. Public routes under `/api/v1/*`; admin under `/api/v1/admin/*` (`JWTAuth` + `RequireRole("admin")`). Cron at `/internal/check-price-alerts` requires the `X-Cron-Secret` header — on Render that endpoint is publicly reachable, so the secret is the *only* gate (the previous nginx 127.0.0.1 allow-list is gone with the move off VMs).

Build version comes from `config.Version` (a Go const). The `/health` endpoint is cheap (no DB hit, used by Docker healthcheck), `/ready` pings Mongo for LB readiness.

### MongoDB collections + indexes

All indexes are created from `internal/repositories/mongodb.go::CreateIndexes` at startup, plus the reviews collection adds its own. When adding a new collection, register its indexes here too. Notable: `products` has a text index across `name|description|brand|tags`; `subscribers` and `users` have unique `email`; `reviews` has unique `(authorEmail, productSlug)`; `price_alerts` indexes `productSlug` and `createdAt`.

The in-memory cache (`services/cache.go`) is per-process. After mutations, services call `cache.InvalidatePattern("products:")` etc. — keep that pattern when adding cached endpoints.

### Frontend (Next.js 14 App Router)

```
app/                  one folder per route; SSR pages call backend directly via fetch() with revalidate
app/admin/            client-side admin panel; uses lib/api.ts (JWT Bearer)
app/api/sitemap/      dynamic sitemap.xml served from Next API
components/ui/        public UI; components/admin/ for admin forms; components/seo/ for schema/breadcrumbs
lib/api.ts            single fetch wrapper, reads token, normalizes errors, clears local storage on 401
lib/auth.ts           localStorage helpers — canonical key is `ck_auth` (object); also mirrors to legacy `token`/`role` keys
types/index.ts        all shared TypeScript types — keep in sync with backend `internal/models`
```

**Auth storage gotcha:** the canonical store is `localStorage['ck_auth']` = `{token, user}`. Legacy `localStorage['token']` and `localStorage['role']` are kept as a mirror because the admin layout (`app/admin/layout.tsx`) and `components/admin/ProductForm.tsx` still read them directly. `lib/api.ts::readToken` checks `ck_auth` first, then falls back to `token`. When adding new auth flows, always write through `setStoredAuth` (which mirrors automatically) and prefer `getStoredAuth` for reads.

**Image hosts** must be allow-listed in `next.config.js`. The catch-all `https://**` was removed for security — add new CDN hostnames explicitly.

**Sort keys** the frontend can pass to `/api/v1/products`: `price_asc`, `price_desc`, `rating`, `views`, `trending`, `popular`, `newest`. Backend logic is in `repositories/product_repository.go::List`. Keep these in sync if you change either side.

### Affiliate URL conversion

`services/affiliate_service.go` detects platform from URL (regex on hostname), extracts product ID per platform (Amazon ASIN, Flipkart pid, Meesho/Myntra path segments), then builds an affiliate URL using env-var partner IDs (`AMAZON_TAG`, `FLIPKART_ID`, `MEESHO_ID`, `MYNTRA_ID`). Falls back to original URL if the partner ID isn't configured. Used by the admin URL Converter and (potentially) by ingestion pipelines.

### Email

`services/email_service.go` sends transactional HTML email via SMTP. If `SMTP_HOST` or `SMTP_USER` is unset, it logs to stdout instead of erroring — useful in dev. All sends are fire-and-forget (`go emailSvc.Send…`) from handlers; do not block requests on SMTP.

### Price-alert cron

`/internal/check-price-alerts` (POST) walks active alerts, looks up each product **by ObjectID** (not slug — that was a v0 bug), records current prices into `priceHistory` (capped at 90 entries via `$slice: -90`), triggers an email when current price ≤ target, and marks the alert triggered+inactive. On Render this is invoked by `bestdealkaro-price-alert-cron` (see `scripts/render-cron/`); the cron container `curl`s the public API with `X-Cron-Secret`.

## Environment

Required in production (server fails fast otherwise):
- `JWT_SECRET` ≥ 32 chars (`openssl rand -hex 32`)
- `MONGO_URI` (Atlas SRV string)
- `CRON_SECRET` (`openssl rand -hex 16`) — without this, `/internal/check-price-alerts` returns 401

Other notable env vars: `ENV=production`, `ALLOWED_ORIGINS` (comma-separated), `AMAZON_TAG`/`FLIPKART_ID`/`MEESHO_ID`/`MYNTRA_ID`, `SMTP_*`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`. Full list with examples in `.env.example`.

## Conventions worth knowing

- Slug uniqueness: products auto-suffix on collision (`product_service.go`); blog posts append a base36 timestamp (`coupon_blog_handler.go::slugify`). Do not assume slugs are deterministic.
- `Active` filter on the public path: `repositories/product_repository.go::GetBySlug` requires `active: true`. Admin paths use `GetByID` and bypass the filter.
- Pagination: handlers return `models.PaginatedResponse{Data, Total, Page, Limit, TotalPages}`; default limit 20, max 100.
- The product `Update` flow does a `ReplaceOne` — `repositories/product_repository.go::Update` recomputes `lowestPrice` / `highestPrice` from the affiliates slice, so always send the full affiliates array on edit.
- `ENV != "production"` keeps gin in debug mode and the dev MongoDB connection pool larger; production gets a 10-conn Atlas-friendly pool.
