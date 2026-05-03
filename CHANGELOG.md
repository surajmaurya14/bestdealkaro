# Changelog

All notable changes to BestDealKaro are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
