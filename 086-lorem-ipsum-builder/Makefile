.PHONY: install dev lint test build check

install:
	npm install

dev:
	npm run dev

lint:
	npm run lint
	npx tsc --noEmit

test:
	npm test

build:
	npm run build

check: lint test
