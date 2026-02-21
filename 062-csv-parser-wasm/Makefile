.PHONY: all build test lint dev clean

all: build test

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

dev: build
	cd www && npm install && npm run dev

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/node_modules
	rm -rf www/dist
