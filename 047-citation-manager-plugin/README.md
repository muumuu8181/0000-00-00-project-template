# Obsidian Citation Manager

Manage academic citations (BibTeX, Zotero, DOI lookup) inside Obsidian.

## Features

- **DOI Lookup**: Insert citations by simply entering a DOI. The plugin fetches metadata from CrossRef.
- **BibTeX Parsing**: Automatically parses BibTeX data.
- **Insertion**: Inserts pandoc-style citations `[@citekey]`.

## Usage

1. Open Command Palette (`Ctrl/Cmd + P`).
2. Search for "Insert Citation by DOI".
3. Enter a DOI (e.g., `10.1038/nature12345`).
4. Click "Fetch Citation".

## Development

### Prerequisites

- Node.js (v18+)
- npm

### Build

```bash
make build
# or
npm run build
```

### Test

```bash
make test
# or
npm test
```

### Lint

```bash
make lint
# or
npm run lint
```

## License

MIT
