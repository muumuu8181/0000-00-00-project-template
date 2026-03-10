# Secret Scanner CLI

## Overview

Secret Scanner CLI is a tool designed to scan git repositories and file trees for accidentally committed secrets. It detects API keys, JWT tokens, private keys, and credentials using a combination of regex patterns and Shannon entropy analysis.

This tool helps prevent credential leaks by identifying potential secrets in your codebase before they are pushed to production.

## Installation

### Prerequisites
- Python 3.10 or higher
- Git

### Steps

1. Clone the repository:
   ```bash
   git clone <repository_url>
   cd 107-secret-scanner-cli
   ```

2. Install dependencies:
   ```bash
   make install
   ```

   Or manually:
   ```bash
   pip install .
   ```

## Usage

The CLI provides a `scan` command to analyze files and directories.

```bash
# Basic scan of the current directory
secret-scan scan .

# Scan a specific file
secret-scan scan path/to/file.py

# Scan with custom entropy threshold (default is 3.8)
secret-scan scan . --entropy-threshold 5.0

# Disable recursive scanning
secret-scan scan . --no-recursive
```

## Examples

**Scanning a repository:**

```bash
$ secret-scan scan .
Scanning . (recursive=True)...
```

**Output:**

```text
Secrets Found: 2
┏━━━━━━━━━━━━━━┳━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┓
┃ File         ┃ Line ┃ Type                         ┃ Snippet                      ┃ Entropy ┃
┡━━━━━━━━━━━━━━╇━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━┩
│ .env         │ 1    │ AWS Access Key ID            │ AKIAIOSFODNN7EXAMPLE         │ 3.85    │
│ src/config.py│ 42   │ Generic API Key              │ ...                          │ 4.92    │
└──────────────┴──────┴──────────────────────────────┴──────────────────────────────┴─────────┘
```

## Configuration

The tool supports the following configuration via CLI arguments:

- `path`: The file or directory to scan.
- `--recursive / --no-recursive`: Enable or disable recursive directory scanning (default: True).
- `--entropy-threshold`: Set the Shannon entropy threshold for generic secret detection (default: 3.8). Higher values reduce false positives but might miss structured secrets.

## Architecture

The tool is built with a modular architecture:

- **Scanner**: Traverses the file system, respecting `.gitignore` rules if applicable.
- **Patterns**: A collection of regex patterns for specific secret types (AWS, GitHub, etc.).
- **Entropy**: Analyzes string randomness to detect generic high-entropy secrets.
- **CLI**: A Click-based interface using Rich for formatted output.

For more details, see [ARCHITECTURE.md](ARCHITECTURE.md).
