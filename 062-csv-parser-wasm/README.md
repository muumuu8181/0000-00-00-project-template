# CSV Parser Wasm

A high-performance CSV parser compiled to WebAssembly, built with Rust.

## Features

- **High Performance**: Built with Rust and compiled to WebAssembly for near-native parsing speed.
- **Streaming Support**: Parses large files chunk-by-chunk using `ReadableStream` integration, minimizing memory usage.
- **Type Inference**: Automatically detects numbers (integers, floats) and booleans.
- **Custom Delimiters**: Configurable delimiter support (default: comma).
- **Robustness**: Handles edge cases like partial records across chunks.

## Project Structure

- `src/`: Rust source code for the CSV parser.
- `tests/`: Integration tests for Wasm bindings.
- `www/`: A Vite-based frontend demo application.
- `pkg/`: Generated Wasm package (created after build).

## Prerequisites

- **Rust**: Install via [rustup](https://rustup.rs/).
- **wasm-pack**: Install via `cargo install wasm-pack` or `npm install -g wasm-pack`.
- **Node.js**: Required for the frontend demo and tests.

## Development

### Build

Compile the Rust code to WebAssembly:

```bash
make build
```

### Test

Run unit tests (Rust) and integration tests (Wasm in Node.js):

```bash
make test
```

### Lint

Check code quality with `clippy` and `rustfmt`:

```bash
make lint
```

### Run Demo

Start the local development server for the frontend demo:

```bash
make dev
```

Open your browser at `http://localhost:5173` (or the port shown in the terminal).

## Usage Example (JavaScript)

```javascript
import init, { WasmCsvParser } from './pkg/csv_parser_wasm.js';

async function parseCsv(file) {
    await init();

    const parser = new WasmCsvParser(44); // 44 is the ASCII code for comma
    const stream = file.stream();
    const reader = stream.getReader();

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // value is a Uint8Array chunk
        const results = parser.push_chunk(value);
        console.log('Parsed chunk:', results);
    }

    const finalResults = parser.finish();
    console.log('Final results:', finalResults);
}
```

## License

MIT
