.PHONY: install build test lint format check

install:
	npm install

build:
	npm run build

test:
	npm test

lint:
	npx eslint .
	npx tsc --noEmit

format:
	npx prettier --write .

check: lint test build
