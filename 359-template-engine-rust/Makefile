.PHONY: test lint clean

test:
	cargo test

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

clean:
	cargo clean
