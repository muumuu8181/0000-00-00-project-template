# UUID Toolkit

Raycast extension for generating UUIDs, NanoIDs, and CUIDs with flexible formatting options.

## Features

- **UUID**: Supports v1, v4, v5, and v7.
- **NanoID**: Fast, url-friendly unique string ID generator.
- **CUID**: Collision-resistant unique IDs.
- **Formatting**:
  - Uppercase
  - No Dashes (for UUIDs)
  - Array Output (JSON format)
- **Bulk Generation**: Generate multiple IDs at once.

## Installation

```bash
npm install
npm run build
npm start
```

## Usage

1. Open Raycast.
2. Run "Generate IDs" command.
3. Select the type (UUID, NanoID, CUID).
4. Configure options (Count, Format).
5. Press `Enter` to copy to clipboard or `Cmd+Enter` to paste to active app.

## Development

```bash
make install
make dev
make test
make lint
```

## License

MIT
