.PHONY: build test lint format dev clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings

format:
	cargo fmt -- --check

dev: build
	cd www && npm install && npm run dev

clean:
	rm -rf pkg target www/node_modules www/dist
