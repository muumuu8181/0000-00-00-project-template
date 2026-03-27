.PHONY: install dev build test lint clean

install:
	npm install --legacy-peer-deps

dev:
	npm run dev

build:
	npm run build

test:
	CI=true npx playwright test

lint:
	npm run lint

clean:
	rm -rf .next node_modules
