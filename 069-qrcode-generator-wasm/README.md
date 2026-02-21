# QR Code Generator WASM

A QR code generator library compiled to WebAssembly using Rust.

## Features

- Generate QR codes in SVG or PNG format.
- Customizable error correction level (L, M, Q, H).
- Support for Micro QR codes.
- Customizable colors (dark/light modules).
- Client-side execution (WASM).

## Directory Structure

- `src/`: Rust source code.
- `tests/`: Rust tests (integration and WASM).
- `www/`: Web frontend (Webpack + simple HTML/JS).
- `.github/workflows/`: CI configuration.

## Prerequisites

- Rust and Cargo
- `wasm-pack`
- Node.js and npm (for the frontend)

## Usage

### Build

```bash
make build
```

### Run Tests

```bash
make test
```

### Run Dev Server

```bash
make dev
```

Then open `http://localhost:8080`.

## License

MIT
