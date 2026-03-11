.PHONY: all build test lint clean check

all: build

build:
	cargo build --release

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

check: lint test

clean:
	cargo clean
