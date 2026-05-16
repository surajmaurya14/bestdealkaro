# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

BestDealKaro — affiliate / price-comparison platform for India. Compares Amazon, Flipkart, Meesho, Myntra. Go API + Next.js frontend. Production runs on **Render** (web services + cron) with **MongoDB Atlas**; deployment details in `RENDER-DEPLOY.md` and `render.yaml`. See `CHANGELOG.md` for the v1.0.0 baseline (previous "v7"/"v8" labels were internal drafts).

## Common commands

### Backend (Go 1.21, in `backend/`)

```bash
cd backend
go mod tidy             # sync go.sum after editing go.mod
go build ./...          # compile everything
go vet ./...            # static checks — runs clean on a healthy tree
go build ./cmd/main.go  # build the server binary directly
go test ./...           # no tests yet — natural v1.1 follow-up
```

### Frontend (Node 20, Next.js 14, in `frontend/`)

```bash
cd frontend
npm install
npm run dev             # next dev (localhost:3000)
npm run typecheck       # tsc --noEmit  ← run after any model/type change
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
internal/services     business logic, in-memory cache invalidation, slug generation, JWT, email, HMAC
internal/handlers     gin handlers, request/response shaping; never talk to mongo directly
internal/middleware   Logger / Recovery / CORS / SecurityHeaders / MaxBodySize / RateLimit / JWTAuth / RequireRole
internal/models       all DTOs + domain structs (Product, Category, SEOPage, PriceAlert, Coupon, Blog, Review, User, Referral)
```

Routes live in **one place only**: `cmd/main.go`. Public routes under `/api/v1/*`; admin under `/api/v1/admin/*` (`JWTAuth` + `RequireRole("admin")`); the internal cron at `/internal/check-price-alerts` is gated by a constant-time comparison against `X-Cron-Secret`.

Build version comes from `config.Version` (a Go const). `/health` is cheap (no DB hit, used by Docker / Render health checks); `/ready` pings Mongo for load-balancer readiness.

### Rate limiting & body size

`middleware.RateLimit` is a per-IP sliding window. **The global limit (200/min) is layered with stricter per-endpoint limits**: `/auth/login` at 10/min and `/auth/register` at 5/min. Each scope gets its own `rateLimiter` instance — they do not share buckets. When adding a new credential or expensive endpoint, layer a second `RateLimit(...)` middleware on that route, don't lower the global.

`middleware.MaxBodySize(10 << 20)` is applied globally — a 10 MB cap. Bulk-import payloads must fit inside this; if you raise it, do it on a specific admin route, not globally.

### MongoDB collections + indexes

All indexes are created from `internal/repositories/mongodb.go::CreateIndexes` at startup, plus the reviews collection adds its own. When adding a new collection, register its indexes here too. Notable:
- `products`: text index on `name|description|brand|tags`; unique `slug`.
- `users`: unique `email`; **sparse unique `referralCode`** — lookups via `UserRepository.GetByReferralCode`.
- `subscribers`: unique `email`. Toggled via `Active` flag; `Subscribe` is an upsert that re-activates a previously-unsubscribed address.
- `reviews`: unique `(authorEmail, productSlug)`.
- `price_alerts`: indexes on `email`, `productId`, `productSlug`, `(active, triggered)`, `createdAt`.

The in-memory cache (`services/cache.go`) is per-process. After mutations, services call `cache.InvalidatePattern("products:")` etc. — keep that pattern when adding cached endpoints.

### Frontend (Next.js 14 App Router)

```
app/                  one folder per route; SSR pages call backend directly via fetch() with revalidate
app/admin/            client-side admin panel; uses lib/api.ts (JWT Bearer)
app/api/sitemap/      dynamic sitemap.xml served from Next API
components/ui/        public UI; components/admin/ for admin forms; components/seo/ for schema/breadcrumbs
lib/api.ts            single fetch wrapper, reads token, normalizes errors, clears local storage on 401
lib/auth.ts           localStorage helpers — canonical key is `ck_auth` (object); also mirrors legacy `token`/`role`
lib/sanitize.ts       HTML allowlist sanitiser — use BEFORE every `dangerouslySetInnerHTML` of admin content
types/index.ts        all shared TypeScript types — keep in sync with backend `internal/models`
```

**Auth storage gotcha:** the canonical store is `localStorage['ck_auth']` = `{token, user}`. Legacy `localStorage['token']` and `localStorage['role']` are kept as a mirror because the admin layout (`app/admin/layout.tsx`) and `components/admin/ProductForm.tsx` still read them directly. `lib/api.ts::readToken` checks `ck_auth` first, then falls back to `token`. When adding new auth flows, always write through `setStoredAuth` (which mirrors automatically) and prefer `getStoredAuth` for reads.

**XSS pattern:** any admin-authored field that may contain HTML (`BlogPost.content`, `SEOPage.intro`) must be rendered through `sanitizeHtml()` from `lib/sanitize.ts`. The sanitiser whitelists `p / br / b / strong / i / em / u / h1-6 / ul / ol / li / blockquote / code / pre / a` and forces `target="_blank" rel="noopener noreferrer"` on links with a safe-scheme `href`. Never render admin HTML directly.

**Image hosts** must be allow-listed in `next.config.js`. The catch-all `https://**` was removed for security — add new CDN hostnames explicitly.

**Sort keys** the frontend can pass to `/api/v1/products`: `price_asc`, `price_desc`, `rating`, `views`, `trending`, `popular`, `newest`. Backend logic is in `repositories/product_repository.go::List`. Search filters honoured at the same path: `q`, `category`, `minPrice`, `maxPrice`, `minRating`, `brand`, `tags` (comma-separated, split on the server), `featured`, plus affiliate-level `platform`, `inStock`, `minDiscount` (via `$elemMatch`). Keep these in sync if you change either side.

### Auth-gated user data

- `GET /api/v1/auth/me` — JWT-protected; the SPA calls this to refresh wallet / referral fields rather than trusting stale localStorage.
- `GET /api/v1/price-alerts` — **JWT-protected**, scopes results to the caller's stored email. The earlier "?email=..." form was an enumeration vector and is gone.
- `GET|POST /api/v1/unsubscribe?email=…&token=…` — no auth header needed, but the `token` is an HMAC-SHA256 of the lowercase email keyed with `JWT_SECRET`. Tokens are produced by `EmailService.UnsubscribeURL` and embedded in every transactional email plus the `List-Unsubscribe` header so Gmail / Outlook show a native unsubscribe button.

### Referral cashback

Implemented in `services/auth_service.go::Register`. On signup:
1. The submitted `referralCode` is looked up via `UserRepository.GetByReferralCode`.
2. A new code for the signing-up user is generated and retried up to 5 times on collision (sparse unique index catches any remaining clash).
3. If a referrer was found, the referrer's `pendingCashback` and `totalEarned` are incremented by `services.ReferralBonus` (₹50) in a detached goroutine — failure here does **not** block signup.

When adjusting the bonus or adding tiers, change `ReferralBonus` in `auth_service.go`; don't sprinkle constants across handlers.

### Affiliate URL conversion

`services/affiliate_service.go` detects platform from URL (regex on hostname), extracts product ID per platform (Amazon ASIN, Flipkart pid, Meesho/Myntra path segments), then builds an affiliate URL using env-var partner IDs (`AMAZON_TAG`, `FLIPKART_ID`, `MEESHO_ID`, `MYNTRA_ID`). Falls back to the original URL if the partner ID isn't configured. Used by the admin URL Converter.

### Email

`services/email_service.go` sends transactional HTML email via SMTP. If `SMTP_HOST` or `SMTP_USER` is unset, it logs to stdout instead of erroring — useful in dev. Every send injects an HMAC `List-Unsubscribe` + `List-Unsubscribe-Post: One-Click` header plus a visible unsubscribe link in the body. Sends are fire-and-forget (`go emailSvc.Send…`) from handlers using `context.Background()` so they survive request cancellation.

### Price-alert cron

`POST /internal/check-price-alerts` walks active alerts, looks up each product **by ObjectID** (not slug — that was the v0 bug), records current prices into `priceHistory` (capped at 90 entries via `$slice: -90`), triggers an email when current price ≤ target, and marks the alert `triggered=true, active=false`. The `MarkTriggered` error is checked first — we do not send the email if persistence fails, otherwise the user gets spammed on every cron tick. On Render this is invoked by `bestdealkaro-price-alert-cron` (see `scripts/render-cron/`); the cron container `curl`s the public API with `X-Cron-Secret`.

## Patterns that bite

- **Goroutines must use `context.Background()`**, not `c.Request.Context()`. The request context is cancelled the moment the handler returns; any fire-and-forget work (click tracking, newsletter signups, price-history writes, alert emails, coupon usage increments, referral credits) will be killed mid-write. Every existing background spawn in the repo follows this rule — preserve it.
- **Slug uniqueness:** `ProductService.Create` auto-suffixes `-2`, `-3`, … on collision via `GetBySlugAny` (which ignores the `active` filter so inactive products are also detected). `Update` rejects a clashing slug with a 409 instead of leaking Mongo's E11000. Blog posts append a base36 timestamp in `coupon_blog_handler.go::slugify`. Do not assume slugs are deterministic.
- **`Active` filter on the public path:** `repositories/product_repository.go::GetBySlug` requires `active: true`. Admin paths use `GetByID`/`GetBySlugAny` and bypass the filter.
- **Cursor hygiene:** every repository method that opens a cursor must `defer cursor.Close(ctx)`. The reviews repo missed this originally — keep an eye on new code.
- **Pagination:** handlers return `models.PaginatedResponse{Data, Total, Page, Limit, TotalPages}`; default limit 20, max 100. Subscribers max 500.
- **The product `Update` flow does a `ReplaceOne`** — `repositories/product_repository.go::Update` recomputes `lowestPrice` / `highestPrice` from the affiliates slice, so always send the full affiliates array on edit. Rating / reviewCount can be reset to 0 (was previously silently ignored).
- **Bulk import response shape:** `{imported, failed, errors[], created}`. `created` is kept as an alias of `imported` for back-compat. Per-row errors capped at 50 entries.
- **Constant-time compare** any secret coming from a header (cron, future webhook). `crypto/subtle.ConstantTimeCompare` is already used for `X-Cron-Secret` and the unsubscribe token — follow the same pattern when adding more.

## Environment

Required in production (server fails fast otherwise):
- `JWT_SECRET` ≥ 32 chars (`openssl rand -hex 32`) — also keys the HMAC unsubscribe tokens
- `MONGO_URI` (Atlas SRV string)
- `CRON_SECRET` (`openssl rand -hex 16`) — without this, `/internal/check-price-alerts` returns 401

Other notable env vars: `ENV=production`, `ALLOWED_ORIGINS` (comma-separated), `AMAZON_TAG`/`FLIPKART_ID`/`MEESHO_ID`/`MYNTRA_ID`, `SMTP_*`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`. Full list with examples in `.env.example`. `PORT` is provided at runtime by Render — don't hardcode it.
