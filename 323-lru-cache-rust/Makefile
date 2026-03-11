.PHONY: test lint build clean fmt

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

build:
	cargo build

clean:
	cargo clean

fmt:
	cargo fmt
