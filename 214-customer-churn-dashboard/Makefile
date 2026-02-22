.PHONY: install dev build lint test typecheck

install:
	npm install --legacy-peer-deps

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

typecheck:
	npx tsc --noEmit

test:
	npx playwright install --with-deps chromium
	npm run test
