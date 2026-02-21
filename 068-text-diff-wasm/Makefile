.PHONY: test test-wasm build lint clean dev

test:
	cargo test

test-wasm:
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

build:
	wasm-pack build --target web

dev: build
	echo "Starting server at http://localhost:8000"
	python3 -m http.server
