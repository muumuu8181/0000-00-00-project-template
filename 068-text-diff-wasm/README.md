# Text Diff Wasm

Myers diff algorithm compiled to WebAssembly for fast, accurate text/code diff generation. Produces unified and side-by-side diff outputs as structured data.

## Features

- **Fast Diffing**: Uses the `similar` crate (Myers algorithm).
- **Structured Output**: Returns JSON-compatible objects for easy rendering in JS.
- **Wasm**: Compiled to WebAssembly for browser usage.

## Build

To build the Wasm package:

```bash
make build
```

This will generate the `pkg/` directory containing the Wasm and JS glue code.

## Test

To run Rust unit tests:

```bash
make test
```

To run Wasm integration tests (requires `wasm-pack` and a supported browser/environment):

```bash
make test-wasm
```

## Demo

To run a local demo:

```bash
make dev
```

Then open the displayed URL in your browser.

## License

MIT
