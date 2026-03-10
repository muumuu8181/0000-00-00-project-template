.PHONY: install dev build lint test clean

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

clean:
	rm -rf .next node_modules playwright-report test-results snippets.db
