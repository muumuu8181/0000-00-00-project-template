.PHONY: build dev test lint clean

build:
	wasm-pack build --target web
	cd www && npm install && npm run build

dev:
	wasm-pack build --target web
	cd www && npm install && npm run dev

test:
	cargo test
	# Use --node for non-UI logic tests to avoid browser requirement in CI
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings
	cargo fmt --check

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/dist
	rm -rf www/node_modules
