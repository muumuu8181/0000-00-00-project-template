# QR Code Generator WASM

A QR code generator compiled to WebAssembly using Rust.

## Features
- SVG and PNG output (client-side)
- Custom modules (via raw matrix access)
- Error correction levels (L, M, Q, H)
- Micro QR code support (Versions M1-M4)
- Highly performant Rust implementation

## Usage

Run the demo locally:
```bash
make dev
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

## API (WASM)

- `generate_qr_svg(text, options)`: Returns SVG string.
- `generate_qr_png(text, options)`: Returns PNG bytes (Uint8Array).
- `generate_qr_matrix(text, options)`: Returns boolean matrix (2D Array).

## Build

```bash
make build
```

## Test

```bash
make test
```
