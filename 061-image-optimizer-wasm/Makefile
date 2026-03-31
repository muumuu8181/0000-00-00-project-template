.PHONY: dev build test lint clean

# Default to dev
all: dev

dev:
	npm install
	npm run dev

build:
	npm install
	npm run build

test:
	npm run test:rust

lint:
	cargo clippy -- -D warnings
	cargo fmt --check
	npm run lint

clean:
	rm -rf dist pkg node_modules target
