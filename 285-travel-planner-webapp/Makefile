install:
	npm install --legacy-peer-deps

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test:
	npx playwright install --with-deps chromium
	npx playwright test

db-push:
	npx prisma db push

db-generate:
	npx prisma generate

.PHONY: install dev build lint test db-push db-generate
