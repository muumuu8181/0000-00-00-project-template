# Obsidian Tag Hierarchy Manager

Visualize and manage Obsidian tags as a hierarchy tree. Rename tags vault-wide, merge duplicates, and create parent/child relationships with drag-and-drop.

## Features
- **Visualize Tags**: See your tags in a tree structure.
- **Rename Tags**: Rename tags and update all occurrences in the vault.
- **Merge Tags**: Merge multiple tags into one.
- **Hierarchy Management**: Drag and drop tags to create parent/child relationships (e.g., `#parent/child`).

## Tech Stack
- TypeScript
- React
- Obsidian Plugin API
- Vitest

## Getting Started

### Prerequisites
- Node.js (v18+)

### Installation
1. Clone the repository.
2. Navigate to `043-tag-hierarchy-manager`.
3. Run `npm install`.

### Development
Start the standalone development server (browser mock):
```bash
make dev
```

### Testing
Run unit tests:
```bash
make test
```

### Building
Build the plugin:
```bash
make build
```

## License
MIT
