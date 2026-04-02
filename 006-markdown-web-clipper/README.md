# Markdown Web Clipper

A Chrome Extension to clip web pages as clean Markdown with frontmatter support.

## Features
- Convert web pages to Markdown.
- Support for custom templates with variables ({{title}}, {{url}}, {{date}}).
- Support for image handling (keeps original URLs).
- Copy to clipboard or download as .md file.
- Export to Obsidian (via URI) or Notion (Manual/API planned).

## Installation

### From Source
1. Clone the repository.
2. Run `npm install`.
3. Run `npm run build`.
4. Open Chrome and navigate to `chrome://extensions`.
5. Enable "Developer mode".
6. Click "Load unpacked" and select the `dist` directory.

## Development

- `npm install`: Install dependencies.
- `npm run dev`: Start dev server (for UI).
- `npm run build`: Build the extension.
- `npm run test`: Run unit tests.
- `npm run lint`: Lint code.

## Configuration

See `.env.example` for environment variables.
