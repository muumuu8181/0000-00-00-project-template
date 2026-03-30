# Coverage Status Bar

This VS Code extension displays test coverage (Line Coverage) in the status bar, sourced from `coverage/lcov.info`.

## Features

- Displays overall line coverage percentage in the status bar.
- Updates automatically when `coverage/lcov.info` changes.
- Click the status bar item to open the coverage report (looks for `coverage/lcov-report/index.html`).
- Color-coded status:
  - Green: Coverage >= 80%
  - Yellow: Coverage >= 50%
  - Red: Coverage < 50%

## Requirements

- A project that generates `coverage/lcov.info` (e.g., using Jest, NYC, c8).

## Extension Settings

This extension contributes the following settings:

* `coverageStatusBar.lcovPath`: Path to the LCOV file relative to the workspace root. Default: `coverage/lcov.info`.

## Development

### Build

```bash
npm install
npm run compile
```

### Test

```bash
make test
```
or
```bash
npm test
```

### Lint

```bash
npm run lint
```
