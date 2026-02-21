# Markdown to HTML Wasm

Blazing-fast Markdown to HTML converter in WebAssembly using Rust's pulldown-cmark. Drop-in replacement for marked.js with CommonMark compliance.

## Overview

This project provides a simple WebAssembly module to convert Markdown strings into HTML strings. It is designed to be lightweight and fast, running directly in the browser.

## Features

- **CommonMark Compliance**: Uses `pulldown-cmark` for reliable parsing.
- **Fast**: WebAssembly performance.
- **Easy Integration**: Can be imported as a standard ES module.
- **Safety**: Safe Rust code by default.

## Usage

### Development

1. Install dependencies:
   - Rust toolchain (`cargo`)
   - `wasm-pack`

2. Build the project:
   ```bash
   make build
   ```

3. Run tests:
   ```bash
   make test
   ```

4. Start demo server:
   ```bash
   make dev
   ```

## License

MIT
