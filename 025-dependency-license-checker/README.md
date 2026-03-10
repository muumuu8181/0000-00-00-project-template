# Dependency License Checker

Checks dependencies for license compliance.

## Features

- Scans NPM dependencies using `license-checker`.
- Scans PIP dependencies (if `pip-licenses` is installed).
- Scans Cargo dependencies (if `cargo-license` is installed).
- Configurable allowlist/denylist via `.env` or config file.
- Outputs detailed reports (JSON, Markdown).

## Usage

```bash
npm install
npm start -- --help
```

## Configuration

Copy `.env.example` to `.env` and adjust settings.

## License

MIT
