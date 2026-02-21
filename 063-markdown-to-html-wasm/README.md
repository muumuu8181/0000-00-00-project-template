# 063-markdown-to-html-wasm

A blazing-fast Markdown to HTML converter in WebAssembly using Rust's [pulldown-cmark](https://github.com/raphlinus/pulldown-cmark).

## Features

- **Fast**: Leveraging Rust's performance via WebAssembly.
- **Complaint**: CommonMark compliant.
- **Drop-in**: Designed to be easy to integrate into existing JS projects.

## Prerequisites

- Rust and Cargo
- wasm-pack
- Node.js and npm

## Usage

### Build

```bash
make build
```

### Test

```bash
make test
```

### Dev Server

```bash
make dev
```

Then open http://localhost:8080.
