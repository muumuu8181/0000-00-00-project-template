SHELL := /bin/bash

.PHONY: all build test lint clean

all: lint build test

build:
	cargo build --target wasm32-unknown-unknown
	wasm-pack build --target web

test:
	cargo test
	wasm-pack test --node

lint:
	cargo clippy --all-targets --all-features -- -D warnings
	cargo fmt -- --check

clean:
	cargo clean
	rm -rf pkg
