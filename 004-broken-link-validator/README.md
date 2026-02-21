# 004 Broken Link Validator

A Chrome extension to scan the current page for broken links, redirects, and anchor errors in real-time.

## Features

- **Real-time scanning**: Checks all `<a>` tags on the page.
- **Link Status**: Validates HTTP status (200, 301/302, 404, 500).
- **Badge Count**: Shows the number of broken links on the extension icon.
- **Detailed Panel**: Popup interface listing broken links with fix suggestions.

## Requirements

- Node.js (v18+)
- Chrome (for loading the extension)

## Setup

1.  Clone the repository.
2.  Run `make install` to install dependencies.
3.  Run `make dev` to start the development server.
4.  Open Chrome, go to `chrome://extensions/`.
5.  Enable **Developer mode**.
6.  Click **Load unpacked** and select the `dist` directory.

## Testing

Run unit tests with Vitest:

```bash
make test
```

## Linting

Run ESLint and Prettier checks:

```bash
make lint
```

## Production Build

```bash
make build
```
