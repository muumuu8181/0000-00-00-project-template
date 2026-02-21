# Smart Link Suggester for Obsidian

Suggest relevant internal wiki-links while typing based on semantic similarity and graph proximity. Shows confidence scores and previews in a floating popup.

## Features

- **Semantic Similarity**: Suggests notes based on TF-IDF cosine similarity between the current note and other notes in the vault.
- **Graph Proximity**: Boosts suggestions for notes that are already linked or close in the graph network.
- **Confidence Scores**: Displays a relevance score for each suggestion.
- **Filtering**: Filters suggestions based on typed query (fuzzy match).

## Installation

1. Clone this repository.
2. Run `npm install` inside `041-smart-link-suggester`.
3. Run `npm run build` to generate `main.js`.
4. Copy `main.js`, `manifest.json`, and `styles.css` (if any) to your Obsidian vault's `.obsidian/plugins/smart-link-suggester/` directory.

## Usage

1. Open Obsidian.
2. Enable the plugin in Settings > Community Plugins.
3. Start typing `[[` in any note.
4. Suggestions will appear based on relevance to the current note's content.
5. Continue typing to filter by filename.

## Development

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
cd 041-smart-link-suggester
npm install
```

### Running Tests

```bash
make test
# or
npm test
```

### Building

```bash
make build
# or
npm run build
```

## License

MIT
