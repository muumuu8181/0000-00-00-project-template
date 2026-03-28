# Text Diff Wasm

A WebAssembly library for computing text diffs using the Myers algorithm (via the `similar` crate).

## Features
- Unified Diff generation
- Side-by-side Diff structure
- High performance (Rust + Wasm)

## Build
```bash
make build
```

## Test
```bash
make test
```

## Usage
Import the WASM module and call `compute_diff(old_text, new_text)`.
