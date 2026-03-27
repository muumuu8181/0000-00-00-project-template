.PHONY: build test lint clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

clean:
	cargo clean
	rm -rf pkg
