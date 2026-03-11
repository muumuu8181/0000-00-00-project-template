.PHONY: all build test dev clean

all: build

build:
	wasm-pack build

test:
	cargo test
	wasm-pack test --headless --chrome

dev: build
	cd www && npm install && npm start

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/node_modules www/dist
