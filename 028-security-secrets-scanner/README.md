# Security Secrets Scanner

A tool to scan pushed commits and PRs for accidentally committed secrets (API keys, tokens, private keys) using pattern matching and entropy analysis.

## Features

- Scans files for common secret patterns (AWS, Google, Slack, etc.).
- Calculates Shannon entropy to detect random-looking strings (potential secrets).
- Blocks merge if secrets are found (when used in CI).

## Installation

```bash
npm install
```

## Usage

### Run Scanner

```bash
# Scan a specific file
npm run dev -- scan <file_path>

# Scan current directory
npm run dev -- scan .
```

### Run Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## Configuration

Secrets patterns and entropy thresholds can be configured in `src/config.ts` (if applicable) or environment variables.

## License

MIT
