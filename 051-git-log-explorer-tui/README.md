# Git Log Explorer TUI

Interactive terminal UI for exploring git history. Browse commits, view diffs, checkout branches, and cherry-pick with keyboard navigation and fuzzy search.

## Features

- **Browse Commits**: Scroll through commit history.
- **View Diffs**: Inspect changes in each commit.
- **Checkout Branches**: Switch between local branches.
- **Cherry-pick**: Cherry-pick commits to the current branch.
- **Search**: Fuzzy search commits by message or hash.

## Tech Stack

- Python
- Textual
- GitPython
- Rich

## Installation

```bash
# Clone the repository
git clone <repository_url>
cd 051-git-log-explorer-tui

# Install dependencies
make install
```

## Usage

```bash
# Run the TUI
make dev
```

Key Bindings:
- `Arrow Up` / `Arrow Down`: Navigate commits
- `Enter`: View commit details
- `b`: Checkout branch
- `c`: Cherry-pick selected commit
- `/`: Search commits
- `q`: Quit

## Development

```bash
# Run tests
make test

# Lint code
make lint
```

## License

MIT
