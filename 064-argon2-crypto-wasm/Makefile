.PHONY: install build test lint dev clean

install:
	cd www && npm install

build:
	wasm-pack build --target web
	cd www && npm run build

test:
	cargo test
	wasm-pack test --headless --chrome

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

dev:
	wasm-pack build --target web
	cd www && npm run dev

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/dist
	rm -rf www/node_modules
