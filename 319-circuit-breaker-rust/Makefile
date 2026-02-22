.PHONY: test lint format clean

test:
	cargo test

lint:
	cargo clippy -- -D warnings

format:
	cargo fmt --all -- --check

clean:
	cargo clean
