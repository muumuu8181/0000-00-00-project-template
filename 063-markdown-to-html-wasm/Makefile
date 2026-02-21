.PHONY: build test lint dev clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy --all-targets --all-features -- -D warnings
	cargo fmt --all -- --check

dev: build
	python3 -m http.server 8080

clean:
	cargo clean
	rm -rf pkg
