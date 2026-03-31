# Dependency Size Lens

VS Code extension to show inline bundle size estimates for npm, pip, and cargo dependencies.

## Features
- Displays size of `npm` packages in `package.json`.
- Displays size of `pip` packages in `requirements.txt`.
- Displays size of `cargo` crates in `Cargo.toml`.
- Warns if package size exceeds configurable threshold (default 500KB).
- Caches results to avoid hitting API limits.

## Supported APIs
- [BundlePhobia](https://bundlephobia.com) (npm)
- [PyPI](https://pypi.org) (pip)
- [Crates.io](https://crates.io) (cargo)

## Development
1. Install dependencies: `npm install`
2. Run tests: `make test`
3. Lint: `make lint`
4. Build: `make build`

## Configuration
- `dependencySizeLens.sizeThreshold`: Threshold in bytes for warning (default: 512000).
