# Image Optimizer WASM

A client-side image optimization tool powered by WebAssembly and Rust. Resize, compress, and convert images (JPEG, PNG, WebP) entirely in your browser without server uploads.

## Features

- **Resize**: Scale images to desired dimensions.
- **Convert**: Switch between JPEG, PNG, and WebP formats.
- **Client-side**: All processing happens locally via WebAssembly.

## Development

### Prerequisites

- Rust (latest stable)
- Node.js (v16+)
- wasm-pack (`cargo install wasm-pack` or `npm install -g wasm-pack`)

### Commands

- `make dev`: Start the development server.
- `make build`: Build the WASM package and the frontend.
- `make test`: Run Rust unit tests and WASM tests.
- `make lint`: Run clippy and rustfmt.

## License

MIT
