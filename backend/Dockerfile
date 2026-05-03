# ─────────────────────────────────────────────────────────────────────────────
# Backend Dockerfile — Multi-arch (AMD64 + ARM64)
# Produces a small, statically-linked binary suitable for Render and any other
# container host. Render builds with TARGETOS/TARGETARCH set automatically.
# ─────────────────────────────────────────────────────────────────────────────

FROM --platform=$BUILDPLATFORM golang:1.21-alpine AS builder

ARG TARGETOS=linux
ARG TARGETARCH=amd64

WORKDIR /app

RUN apk add --no-cache git ca-certificates

COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Statically link so we can use a tiny final image.
RUN CGO_ENABLED=0 GOOS=${TARGETOS} GOARCH=${TARGETARCH} \
    go build -trimpath -ldflags="-s -w" -o server ./cmd/main.go

# ─────────────────────────────────────────────────────────────────────────────
# Final stage — minimal image
# ─────────────────────────────────────────────────────────────────────────────
FROM alpine:3.19

RUN apk add --no-cache ca-certificates tzdata wget

# Set timezone to IST (India Standard Time)
ENV TZ=Asia/Kolkata
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

WORKDIR /app
COPY --from=builder /app/server .

RUN adduser -D -s /bin/sh appuser
USER appuser

# PORT is provided at runtime by Render (defaults to 8080 locally).
EXPOSE 8080
ENV PORT=8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://localhost:${PORT:-8080}/health" || exit 1

CMD ["./server"]
