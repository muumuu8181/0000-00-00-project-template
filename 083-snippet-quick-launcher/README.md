# Snippet Quick Launcher

Search and insert code snippets from a local JSON library directly into any app via clipboard. Supports variables, templates, and tag-based filtering.

## Features

- **Search Snippets**: Quickly find snippets by title or tags.
- **Variable Support**: Define placeholders like `{{variable}}` in your snippets.
- **Clipboard Integration**: Automatically copy snippet to clipboard or paste to the frontmost application.
- **Tag Filtering**: Filter snippets by tags.

## Installation

1.  Clone the repository.
2.  Run `npm install`.
3.  Run `npm run dev` to start the Raycast extension in development mode.

## Development

-   `make install`: Install dependencies.
-   `make test`: Run tests.
-   `make lint`: Run linter.
-   `make typecheck`: Run type checking.

## Usage

1.  Open Raycast.
2.  Type "Launch Snippets".
3.  Select a snippet to insert.
4.  If the snippet has variables (e.g., `Hello {{name}}`), you will be prompted to enter the value.
