.PHONY: install dev build test lint

install:
	npm install

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test:
	npx playwright install --with-deps chromium
	npm run test

test-ui:
	npm run test:ui
