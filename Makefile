.PHONY: dev build up down logs logs-api logs-web seed-seo clean test-backend build-backend typecheck-frontend

# Local dev (backend + frontend; database runs on MongoDB Atlas)
dev:
	docker compose up --build

# Production-style build (no cache)
build:
	docker compose build --no-cache

# Detached
up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

logs-api:
	docker compose logs -f backend

logs-web:
	docker compose logs -f frontend

# Seed SEO landing pages — talks to MONGO_URI directly (Atlas).
# Requires mongosh installed locally.
seed-seo:
	mongosh "$$MONGO_URI" scripts/seed_seo_pages.js

clean:
	docker compose down -v --remove-orphans

# Backend
test-backend:
	cd backend && go test ./...

build-backend:
	cd backend && go build ./cmd/main.go

# Frontend
typecheck-frontend:
	cd frontend && npm run typecheck
