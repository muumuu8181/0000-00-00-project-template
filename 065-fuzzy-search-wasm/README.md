# Fuzzy Search WASM

A client-side full-text search library using Aho-Corasick (exact matching) and Nucleo (fuzzy matching), compiled to WebAssembly.

## Features
- Fast fuzzy search using `nucleo-matcher`.
- Exact substring matching using `aho-corasick`.
- Lightweight WASM binary for client-side use.

## Usage
Add the WASM module to your web project and use the exposed `FuzzySearcher` class.

## Development
See `Makefile` for commands.
`make dev` starts a demo server.
