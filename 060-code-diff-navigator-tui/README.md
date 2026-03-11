# Code Diff Navigator TUI

An interactive terminal diff viewer with side-by-side mode, file tree, syntax highlighting, and keyboard navigation. Integrates with git and arbitrary files.

## Features
- **Side-by-Side Diff**: Clear visual comparison.
- **File Tree Navigation**: Browse files in your repository or directory.
- **Syntax Highlighting**: Powered by `rich`.
- **Git Integration**: View changes in your git repository (HEAD vs Working Copy).
- **Keyboard Navigation**: Efficient navigation.

## Requirements
- Python 3.8+
- Terminal with color support

## Installation

```bash
make install
```

## Usage

Run the application:

```bash
make run
```

Or directly with python:

```bash
python3 -m src.main [path_to_repo_or_file]
```

## Development

- Run tests: `make test`
- Lint code: `make lint`
- Format code: `make format`
