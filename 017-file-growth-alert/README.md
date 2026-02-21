# File Growth Alert

Track file size history and alert when a file grows beyond a configured threshold. Shows a diff graph of size changes over recent saves in the status bar.

## Features

- **File Size History**: Tracks the history of file sizes for open files.
- **Growth Alerts**: Warns you if a file grows significantly between saves.
- **Status Bar Integration**: Displays the current file size and the difference from the last save.

## Configuration

- `fileGrowthAlert.maxHistorySize`: Maximum number of history entries to keep (default: 10).
- `fileGrowthAlert.growthThreshold`: Threshold in bytes to trigger a warning diagnostic (default: 1024).

## Development

1. `make install`
2. `make build`
3. `make test`

## License

MIT
