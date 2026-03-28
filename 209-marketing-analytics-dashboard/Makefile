.PHONY: install dev build lint test clean

install:
	npm install
	npx playwright install --with-deps

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test:
	npx playwright install --with-deps
	npm run test

clean:
	rm -rf .next node_modules
