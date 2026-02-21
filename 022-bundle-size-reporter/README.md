# Bundle Size Reporter

A tool to compare JavaScript bundle sizes between a base branch and a PR, posting a detailed comment with file-by-file breakdown, size delta, and threshold failure if configured.

## Installation

```bash
npm install
```

## Usage

### CLI

```bash
npm start -- --base path/to/base-stats.json --current path/to/current-stats.json --token YOUR_GITHUB_TOKEN
```

### GitHub Actions

To use this in your GitHub Actions workflow:

1. Generate `stats.json` or `size-limit` JSON output for the base branch.
2. Generate `stats.json` or `size-limit` JSON output for the current branch.
3. Run this tool.

## Development

- `make install`: Install dependencies
- `make build`: Build the project
- `make test`: Run tests
- `make lint`: Run linter
