.PHONY: build test dev lint

build:
	npx wasm-pack build

test:
	cargo test
	npx wasm-pack test --node

dev:
	cd www && npm start

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check
