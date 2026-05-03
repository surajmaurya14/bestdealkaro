#!/bin/sh
# Calls the BestDealKaro internal price-alert checker.
# Render Blueprint sets $API_URL (e.g. bestdealkaro-api.onrender.com) and
# $CRON_SECRET. Both are required.
set -eu

if [ -z "${API_URL:-}" ] || [ -z "${CRON_SECRET:-}" ]; then
  echo "ERROR: API_URL and CRON_SECRET must be set" >&2
  exit 1
fi

# Render `host` property is the bare hostname; force https since Render-hosted
# services are TLS-only.
URL="https://${API_URL}/internal/check-price-alerts"

echo "→ POST ${URL}"
response=$(curl -fsS -X POST \
  -H "X-Cron-Secret: ${CRON_SECRET}" \
  -H "Content-Type: application/json" \
  --max-time 60 \
  "${URL}")

echo "${response}"
