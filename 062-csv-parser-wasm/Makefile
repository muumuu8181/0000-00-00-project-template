export PATH := $(HOME)/.cargo/bin:$(PATH)

.PHONY: build test dev lint clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

dev:
	npm install
	npm run dev

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

clean:
	cargo clean
	rm -rf pkg node_modules dist
