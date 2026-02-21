.PHONY: build test dev lint clean install-tools

build:
	wasm-pack build

test:
	cargo test
	# Run browser tests if Firefox is available (e.g. in CI or local dev with Firefox)
	if command -v firefox >/dev/null; then \
		wasm-pack test --headless --firefox; \
	else \
		echo "Firefox not found, skipping browser tests. Install Firefox to run WASM integration tests."; \
	fi

dev: build
	cd www && npm install && npm start

lint:
	cargo clippy -- -D warnings
	cargo fmt -- --check

clean:
	cargo clean
	rm -rf pkg
	rm -rf www/dist
	rm -rf www/node_modules

install-tools:
	curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
