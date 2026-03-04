# Env Var Inlay Hints

VS Code extension that shows inline hints for environment variables referenced in your code. It helps developers quickly see the values of environment variables without leaving the editor or checking `.env` files manually.

## Features

- **Inline Values**: Displays the value of `process.env.VAR` or `import.meta.env.VAR` directly in the editor as an inlay hint.
- **Masking**: Sensitive values are masked (e.g., `AP...`) to prevent accidental screen exposure, while still indicating the variable is set.
- **Missing Variable Warning**: Warns if a referenced variable is missing from your `.env` file with a `MISSING` label.
- **Hover Details**: Hover over the hint to see the variable name, source file, and full value (if available locally).

## Usage

1. Open a workspace with a `.env` file in the root directory.
2. Open a JavaScript (`.js`, `.jsx`) or TypeScript (`.ts`, `.tsx`) file.
3. Reference an environment variable (e.g., `process.env.API_KEY`).
4. The extension will display an inline hint next to the variable.

## Development

To build and test the extension locally:

1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Run `npm run compile` to build the extension.
4. Run `npm test` to run the unit tests.

## Requirements

- VS Code 1.74.0 or higher.
