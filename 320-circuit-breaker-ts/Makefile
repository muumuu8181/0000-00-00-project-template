install:
	npm install

test:
	npx vitest run

lint:
	npx eslint . && npx prettier --check .

build:
	npx tsc

all: install lint test build
