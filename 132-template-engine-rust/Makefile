.PHONY: all test lint format clean build

all: build

build:
	cargo build --features cli

test:
	cargo test

lint:
	cargo clippy --all-targets --all-features -- -D warnings
	cargo fmt --all -- --check

format:
	cargo fmt --all

clean:
	cargo clean
