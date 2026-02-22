.PHONY: build test lint format clean

build:
	cargo build

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt --check

format:
	cargo fmt

clean:
	cargo clean
