.PHONY: build test lint dev clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings
	cargo fmt --check

dev: build
	npm install --prefix www
	npm run dev --prefix www

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/dist
