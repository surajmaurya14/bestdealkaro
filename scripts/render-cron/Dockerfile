# Tiny Render Cron container that hits the protected price-alert endpoint.
# Reads $API_URL (host name without scheme) and $CRON_SECRET at run time.
FROM alpine:3.19

RUN apk add --no-cache curl ca-certificates

COPY check-price-alerts.sh /usr/local/bin/check-price-alerts.sh
RUN chmod +x /usr/local/bin/check-price-alerts.sh

CMD ["/usr/local/bin/check-price-alerts.sh"]
