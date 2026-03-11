.PHONY: test lint format check run clean

test:
	cargo test

lint:
	cargo clippy -- -D warnings

format:
	cargo fmt --all

check:
	cargo check

run:
	cargo run -- --help

clean:
	cargo clean
