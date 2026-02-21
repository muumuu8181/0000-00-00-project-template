# 070-url-parser-wasm

A WHATWG URL Standard compliant URL parser in WebAssembly.

## Features

- **Strict Compliance**: Uses the Rust `url` crate for WHATWG compliance.
- **Detailed Error Reporting**: Returns structured JSON errors for better debugging.
- **WebAssembly**: Fast and efficient parsing in the browser.
- **Secure**: No hardcoded secrets.

## Usage

1. Build the project:
   ```bash
   make build
   ```

2. Run tests:
   ```bash
   make test
   ```

3. Start the demo UI:
   ```bash
   make dev
   ```

## Development

- **Linting**: `make lint`
- **Testing**: `make test`

## License

MIT
