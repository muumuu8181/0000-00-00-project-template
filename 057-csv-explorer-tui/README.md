# CSV Explorer TUI

Explore and edit large CSV files in the terminal with virtual scrolling, column filtering, sorting, basic stats, and export.

## Features
- **Virtual Scrolling**: Handle large CSV files efficiently.
- **Filtering**: Filter rows by column values.
- **Sorting**: Sort columns in ascending or descending order.
- **Stats**: View mean, median, and null counts for columns.
- **Edit**: Edit cell values directly.
- **Export**: Export filtered/sorted data to a new CSV file.

## Tech Stack
- Python
- Textual (TUI framework)
- DuckDB (Data processing)
- Rich (Formatting)

## Installation

```bash
pip install -e .[dev]
```

## Usage

```bash
# Run via textual dev console
textual run --dev src.tui:app

# Or directly (once installed)
python -m src.tui
```

## Development

```bash
make install
make test
make lint
make format
```
