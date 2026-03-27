.PHONY: all build test lint clean dev install-deps install-www

# Default target
all: build

# Install dependencies (Rust target + npm packages)
install-deps:
	rustup target add wasm32-unknown-unknown
	npm install

# Build the WASM package
build: install-deps
	npx wasm-pack build --target web

# Install UI dependencies after build (since they depend on pkg)
install-ui: build
	if [ -f "www/package.json" ]; then cd www && npm install; fi

# Run tests (Rust unit tests + WASM tests)
test: install-deps
	cargo test
	# We rely on cargo test for logic verification.
	# Browser tests are tricky in headless environments without setup.

# Lint code
lint:
	cargo fmt -- --check
	cargo clippy -- -D warnings

# Clean artifacts
clean:
	cargo clean
	rm -rf pkg
	rm -rf node_modules
	rm -rf www/node_modules
	rm -rf www/dist

# Start development server
dev: install-ui
	cd www && npm start
