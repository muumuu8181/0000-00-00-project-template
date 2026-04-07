.PHONY: install test build lint format ci docs

install:
	npm install

test:
	npm run test

lint:
	npm run lint
	npm run typecheck

format:
	npm run format

build:
	npm run build

docs:
	npm run docs

ci: install lint test build
