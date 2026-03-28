# JSON Schema Validator WASM

A JSON Schema (Draft 7/2020-12) validator compiled to WebAssembly.

## Features

- Validate large payloads client-side
- Detailed error paths
- Human-readable messages
- Written in Rust, compiled to WASM

## Usage

### Build

```bash
make build
```

### Test

```bash
make test
```

### Run Demo

```bash
make dev
```
Open http://localhost:8000 in your browser.

## License

MIT
