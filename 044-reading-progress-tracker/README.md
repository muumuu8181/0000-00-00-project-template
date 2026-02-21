# Reading Progress Tracker

An Obsidian plugin to track reading progress for books and articles stored in Obsidian via frontmatter metadata.

## Features

- Visual progress bars for reading progress.
- Tracks completion dates and reading stats.
- Uses frontmatter metadata: `total_pages`, `current_page`, `status`.

## Usage

Add the following frontmatter to your notes:

```yaml
---
total_pages: 300
current_page: 150
status: reading
started: 2023-01-01
---
```

Add a code block to your note to visualize the progress:

    ```reading-progress
    ```

## Development

1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Build: `npm run build`
4. Dev mode: `npm run dev`

## License

MIT
