.PHONY: all test lint format

all: format lint test

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

format:
	cargo fmt

dev:
	cargo watch -x test
