# JSON Response Beautifier

A Chrome Extension that automatically formats JSON and XML API responses with syntax highlighting, code folding, and search capabilities.

## Features
- Automatic detection of JSON and XML content.
- Syntax highlighting using CodeMirror.
- Collapsible nodes (Code Folding).
- Search within the response.
- Copy Path functionality (shows path to current node).

## Development

### Prerequisites
- Node.js (v18+)
- npm

### Setup
```bash
make install
```

### Build
```bash
make build
```
The output will be in the `dist/` directory.

### Load in Chrome
1. Open `chrome://extensions/`.
2. Enable "Developer mode".
3. Click "Load unpacked".
4. Select the `dist/` directory.

### Testing
```bash
make test
```

### Linting
```bash
make lint
```
