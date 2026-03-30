.PHONY: all build test clean check fmt lint

all: check build test

build:
	@echo "Building byte-inspector..."
	cargo build

test:
	@echo "Running tests..."
	cargo test

check:
	@echo "Checking code..."
	cargo check

fmt:
	@echo "Formatting code..."
	cargo fmt

lint:
	@echo "Linting with clippy..."
	cargo clippy -- -D warnings

clean:
	@echo "Cleaning up..."
	cargo clean
