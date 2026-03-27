.PHONY: build test dev clean

build:
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --headless --chrome

dev: build
	python3 -m http.server

clean:
	cargo clean
	rm -rf pkg
