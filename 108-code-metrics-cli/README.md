# Code Metrics CLI

A command-line tool to calculate code quality metrics for Python, JavaScript, TypeScript, and Go projects.

## Overview

This tool analyzes source code to provide insights into complexity, maintainability, and coupling. It supports multiple languages and outputs a formatted table of metrics.

### Supported Languages
- Python (`.py`)
- JavaScript (`.js`, `.jsx`, `.mjs`, `.cjs`)
- TypeScript (`.ts`, `.tsx`)
- Go (`.go`)

### Metrics Calculated
- **LOC (Lines of Code):** Non-empty lines of code.
- **Cyclomatic Complexity:** Number of independent paths through the code (control flow).
- **Comment Ratio:** Percentage of lines that are comments.
- **Function Length:** Average number of lines per function.
- **Coupling:** Number of unique imports/dependencies.

## Installation

### Prerequisites
- Python 3.10+
- `pip`

### Install from Source

```bash
git clone https://github.com/your-repo/code-metrics-cli.git
cd code-metrics-cli
make install
```

## Usage

Run the tool on a file or directory:

```bash
code-metrics <path>
```

### Options

- `--exclude`, `-e`: Exclude files or directories matching the pattern. Can be used multiple times.

### Examples

**Analyze current directory:**
```bash
code-metrics .
```

**Analyze a specific file:**
```bash
code-metrics src/main.py
```

**Exclude specific folders:**
```bash
code-metrics . -e tests -e docs
```

**Output Example:**

```
                                  Code Metrics
┏━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━┳━━━━━━━━━━┓
┃ Filename     ┃ Language   ┃ LOC ┃ Complexity ┃ Comments % ┃ Avg Func Len ┃ Coupling ┃
┡━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━╇━━━━━━━━━━┩
│ src/main.py  │ Python     │ 120 │ 15         │ 12.5%      │ 20.0         │ 5        │
│ src/utils.js │ Javascript │ 45  │ 8          │ 5.0%       │ 10.0         │ 2        │
└──────────────┴────────────┴─────┴────────────┴────────────┴──────────────┴──────────┘
```

## Configuration

Configuration is handled via command-line arguments and environment variables.

- **Ignore Patterns:** Default ignores include `.git`, `__pycache__`, `node_modules`, `venv`, `dist`, `build`.
- **Environment Variables:**
  - `IGNORE_DIRS`: Comma-separated list of additional directories to ignore (loaded from `.env` file if present).
  - `--exclude` CLI option takes precedence and adds to the list.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.

## Development

### Setup

```bash
make install
```

### Run Tests

```bash
make test
```

### Linting

```bash
make lint
```

## License

MIT
