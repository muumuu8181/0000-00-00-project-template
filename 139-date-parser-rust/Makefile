.PHONY: all test lint fmt check clean

all: test lint

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt --check

fmt:
	cargo fmt

check:
	cargo check

clean:
	cargo clean
