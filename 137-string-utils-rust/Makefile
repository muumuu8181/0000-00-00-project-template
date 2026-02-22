.PHONY: all test lint format build ci check

all: test lint format

test:
	cargo test

lint:
	cargo clippy -- -D warnings

format:
	cargo fmt --all -- --check

build:
	cargo build

check:
	cargo check

ci: format lint test
