# Habit Tracker Plugin

Track daily habits with a visual calendar grid embedded in notes. Log completions, view streaks, and generate weekly habit reports from frontmatter data.

## Features

- Visual calendar grid (GitHub contribution style)
- Streak calculation (current & max)
- Works directly with Obsidian frontmatter

## Usage

1.  Add habit data to your note's frontmatter:
    ```yaml
    habits:
      - 2024-01-01
      - 2024-01-02
    ```

2.  Add a code block:
    ```markdown
    ```habit-tracker
    ```

## Development

1.  Clone repository
2.  `cd 049-habit-tracker-plugin`
3.  `npm install`
4.  `make dev` to start dev server (watch mode)
5.  `make test` to run tests

## License

MIT
