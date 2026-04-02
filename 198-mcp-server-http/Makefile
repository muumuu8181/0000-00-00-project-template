.PHONY: install build test lint format clean check

install:
	npm install

build:
	npm run build

test:
	npm run test

lint:
	npm run lint

format:
	npm run format

clean:
	rm -rf dist node_modules

check: lint test build
