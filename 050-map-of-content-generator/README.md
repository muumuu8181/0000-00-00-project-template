# 050 Map of Content Generator

This tool analyzes a collection of markdown notes (simulated via file input or mock data) to identify clusters and generate Map of Content (MOC) notes.

## Features

- Parse markdown content for `[[WikiLinks]]`.
- Build a graph representation of notes and links.
- Identify clusters (e.g., connected components or star-like clusters).
- Generate Markdown MOCs with hierarchical structures.

## Usage

1. `npm install`
2. `npm run build`
3. `npm run dev` (or `make dev`)

## Development

- `make test`: Run unit tests.
- `make lint`: Lint and format code.

## License

MIT
