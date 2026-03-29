.PHONY: build test lint format clean check run

# Build the project
build:
	cargo build

# Run all tests
test:
	cargo test

# Check code style and linting
lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

# Format code
format:
	cargo fmt

# Clean build artifacts
clean:
	cargo clean

# Check the code for compilation errors
check:
	cargo check

# Run the project (example)
run:
	cargo run -- --help
