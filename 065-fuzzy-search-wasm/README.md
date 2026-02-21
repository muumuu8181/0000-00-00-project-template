# Fuzzy Search WASM

A client-side full-text search library compiled to WebAssembly, featuring Aho-Corasick for multi-pattern matching and Nucleo for fuzzy searching.

## Features

- **Fuzzy Search**: Powered by `nucleo` for high-performance fuzzy matching.
- **Exact Match**: Powered by `aho-corasick` for fast multi-keyword finding.
- **WASM**: Compiled via `wasm-pack` for browser usage.

## Build

```bash
make build
```

## Test

```bash
make test
```

## Usage (JavaScript)

```js
import init, { SearchEngine } from './pkg/fuzzy_search_wasm.js';

async function run() {
    await init();

    const engine = new SearchEngine();
    engine.add_document("doc1", "Hello world");
    engine.add_document("doc2", "Fuzzy search is cool");

    // Fuzzy search
    const results = engine.fuzzy_search("fuzzy");
    console.log(results); // [{ id: "doc2", score: ... }]

    // Exact match
    const matches = engine.exact_match(["Hello", "world"]);
    console.log(matches); // Matches in doc1
}
run();
```
