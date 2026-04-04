# Markdown Lint CLI

A command-line interface tool to lint Markdown files for style consistency and errors.

## Overview

This tool ensures that your Markdown files adhere to specific style guidelines and checks for common errors. It uses AST parsing to reliably check rules regardless of formatting quirks.

### Features
- **Heading Hierarchy**: Checks that heading levels increment by at most one (e.g., h1 -> h2 is OK, h1 -> h3 is an error).
- **Alt Text**: Ensures all images have alternative text.
- **Broken Internal Links**: Verifies that relative links point to existing files.
- **Configuration**: Disable rules via configuration file.

## Installation

You can install this tool via pip from the source directory:

```bash
pip install .
```

Or for development:

```bash
make install
```

## Usage

Run the linter on one or more files or directories:

```bash
markdown-lint src/
markdown-lint README.md docs/
```

### Options

- `--config`, `-c`: Path to a custom configuration YAML file.
- `--help`: Show help message.

## Examples

**Lint a directory:**

```bash
$ markdown-lint docs/
```

**Output:**

```
Linting Errors
┏━━━━━━━━━━━━━━┳━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ File         ┃ Location ┃ Rule ID           ┃ Message                          ┃
┡━━━━━━━━━━━━━━╇━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ docs/bad.md  │ 5:1      │ heading-hierarchy │ Heading level skipped: h1 -> h3  │
│ docs/img.md  │ 10:0     │ alt-text          │ Image missing alt text           │
└──────────────┴──────────┴───────────────────┴──────────────────────────────────┘

Found 2 errors.
```

## Configuration

You can configure the linter using a `.markdown-lint.yaml` file in your project root or pass it via `--config`.

**Example `.markdown-lint.yaml`:**

```yaml
rules:
  heading-hierarchy:
    enabled: true
  internal-link:
    enabled: true

ignore:
  - alt-text
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
