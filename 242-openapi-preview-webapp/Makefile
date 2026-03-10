.PHONY: install dev build lint test ci

install:
	npm install
	npx playwright install --with-deps chromium

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test:
	npx playwright test

ci: lint build test
