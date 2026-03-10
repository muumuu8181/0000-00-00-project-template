.PHONY: install dev build start lint test clean

install:
	npm install
	npx prisma generate
	# Ensure the database is ready (push schema for sqlite)
	npx prisma db push

dev:
	npm run dev

build:
	npm run build

start:
	npm run start

lint:
	npm run lint

test:
	# Install playwright browsers if not present (handled by playwright test usually, but good to be explicit)
	npx playwright install --with-deps chromium
	npm run test

clean:
	rm -rf .next node_modules
