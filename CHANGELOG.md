# Changelog

All notable changes to BestDealKaro are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v1.0.1] — Production audit pass

Second audit covering every untouched source file and every frontend ↔ backend
contract.

### Fixed (Critical)
- **Detached goroutines for background work**: `TrackClick`, `Subscribe`,
  `IncrementUsage`, the price-alert cron's `AddPriceHistory` writes, and the
  trigger email now use `context.Background()`. Previously each ran with the
  HTTP request's context and could be cancelled before the work completed —
  silently dropping click events, newsletter signups, coupon usage counters,
  and price-history points.
- **XSS in admin-authored HTML**: blog post body and SEO page intro now pass
  through a strict allowlist sanitizer (`frontend/lib/sanitize.ts`) before
  `dangerouslySetInnerHTML`. Only paragraphs, headings, lists, links and
  basic emphasis survive; scripts, iframes, inline `on*` handlers and
  `javascript:` URLs are escaped.
- **Admin "edit product" page used the public slug endpoint with an ID**,
  so it 404'd for every product. Added `GET /api/v1/admin/products/:id`
  and rewired `ProductForm` to use it.
- **Bulk import field-name mismatch** (`{created, failed}` vs
  `{imported, errors[]}`) — failures used to be silently hidden. Backend now
  returns `imported`, `failed`, and an `errors[]` array with row-level
  messages (capped at 50 to bound the response size). Frontend reads both
  shapes for back-compat.

### Fixed (High)
- Review create now resolves and persists `ProductID` from the slug, so
  reviews join cleanly to products.
- Review create returns 409 on duplicate (was silently returning 200 with
  null data); 500 on real DB errors with a user-friendly message.
- `ReviewRepository` was missing `defer cursor.Close(ctx)` on three queries
  — fixed.
- Search-page filters for `platform`, `inStock`, and `minDiscount` are now
  honoured by the backend (`$elemMatch` over the affiliates array). They
  were silently ignored before.
- Admin layout now reads `ck_auth` as a fallback when the legacy keys are
  missing, so the auth guard isn't bypassable by clearing only one half.
  Admin logout clears all three keys.
- `Category` model gained `UpdatedAt`; create/update now stamp it.
- `ProductForm` had no MRP input — strike-through prices and discount %
  were always 0 for admin-entered products. Added the field.
- Newsletter footer now shows a friendly error instead of silently
  failing.

### Fixed (Medium)
- Admin CSV exports (price-alerts, subscribers) are now RFC 4180-quoted, so
  values containing commas, quotes or newlines no longer corrupt the file.
- `ProductReviews` form surfaces the API error string (duplicate, validation,
  etc.) instead of silently failing.

### Added
- `api.adminGetProduct(id)` wrapper.
- `api.getCategoryBrands(slug)` wrapper (the backend route existed but had
  no caller).
- `lib/sanitize.ts` — minimal allowlist HTML sanitizer.

## [v1.0.0] — Production v1

This release is the first audited, production-ready cut. Previous `v7`/`v8`
markers in source were internal drafts.

### Fixed (Critical)
- **Backend wouldn't compile**: removed duplicate `SubscribeRequest` declaration
  in `internal/models/models.go`.
- **Frontend wouldn't compile**: closed unmatched `<div>` wrappers in
  `app/admin/price-alerts/page.tsx` and `app/admin/subscribers/page.tsx`.
- **Auth token not sent on user routes**: `lib/api.ts` now reads from the
  canonical `ck_auth` localStorage entry written by `setStoredAuth`, with a
  fallback to the legacy `token` key. Admin login mirrors both for the
  existing admin layout guard.
- **Price-alert cron silently looked up products by slug, never matching**:
  `CheckPriceAlerts` now resolves products by `_id` via `productRepo.GetByID`.
- **`tsconfig.json` had no `target`**: TS defaulted to ES3, breaking `Set`
  iteration. Now pinned to `es2020`.

### Fixed (High)
- Coupon listing returned expired coupons when both `Active=true` and a
  platform filter were set: the platform `$or` was overwriting the expiry
  `$or`. Both clauses are now combined under `$and`.
- `User` and `PriceAlert` models gained the fields the frontend has always
  expected (`referralCode`, `walletBalance`, `productSlug`, `productName`),
  so the referral page and `my-alerts` deep-links work.
- Product listing now accepts the sort keys the UI sends
  (`views`, `trending`, `popular`, `newest`).
- Auto-dedupes product slugs on collision instead of returning a 500 from a
  unique-index violation.
- `auth/register` now generates a referral code per user; emails are
  lowercased and trimmed at both signup and login.

### Added
- `GET /api/v1/auth/me` — JWT-protected profile endpoint; the account page now
  refreshes wallet/referral data from the server instead of trusting stale
  localStorage.
- `GET /ready` — deep-health endpoint that pings MongoDB. `/health` stays
  cheap for load-balancer liveness probes.
- `app/error.tsx` global error boundary with retry CTA.
- `app/loading.tsx` route-level loading skeleton.
- `viewport` export on `app/layout.tsx` (Next 14 best-practice).
- Structured panic recovery middleware (`middleware.Recovery`) so panics emit
  a logged JSON 500 rather than leaking a stack to the client.

### Changed
- `JWT_SECRET` is now required (>=32 chars) and `MONGO_URI` is required when
  `ENV=production`. The server fails fast on startup otherwise.
- JWT lifetime extended from 24h to 7d (less re-login friction; logout still
  clears the local token).
- Newsletter `Subscribe` is now a single-roundtrip upsert; real errors are
  reported to the client instead of being silently swallowed as success.
- CORS now sets `Vary: Origin`, allows credentials for matched origins,
  rejects pre-flights from unknown origins, and accepts `X-Requested-With` /
  `X-Cron-Secret`.
- `next.config.js` removed the catch-all `https://**` image host pattern in
  favour of an explicit allow-list of trusted CDNs.
- `Logger` middleware logs 5xx as error / 4xx as warn for easier alerting.

### Security
- Admin-mode product update can now reset `rating`/`reviewCount` to 0 (was
  silently ignored before).
- The `/internal/check-price-alerts` cron endpoint now requires
  `CRON_SECRET` to be configured; otherwise it returns 401 even from
  whitelisted IPs.

[v1.0.0]: https://github.com/your-org/bestdealkaro/releases/tag/v1.0.0
