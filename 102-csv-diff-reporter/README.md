# CSV Diff Reporter

A powerful CLI tool to compare two CSV files and report added, removed, and changed rows. It supports fuzzy key matching and multiple output formats.

## Overview

CSV Diff Reporter helps you analyze changes between two CSV datasets. Whether you are tracking data updates, validating migrations, or auditing changes, this tool provides a clear and customizable report.

**Key Features:**
- **Strict Diffing:** Identifies added, removed, and changed rows based on a primary key.
- **Column Selection:** Compare specific columns or all common columns.
- **Fuzzy Matching:** Detects keys that are slightly different (e.g., typos) and reports them as matches.
- **Multiple Formats:** Output reports in Rich Table (terminal), JSON, Markdown, or HTML.
- **Performance:** Uses DuckDB for efficient data processing.

## Installation

Requires Python 3.10+.

```bash
# Clone the repository
git clone https://github.com/your-repo/csv-diff-reporter.git
cd csv-diff-reporter

# Install dependencies
make install
```

## Usage

The main command is `diff`.

```bash
csv-diff diff [OPTIONS] FILE1 FILE2
```

### Arguments

- `FILE1`: Path to the first CSV file (Base).
- `FILE2`: Path to the second CSV file (Comparison).

### Options

- `--key`, `-k` (Required): Primary key column name used to match rows.
- `--columns`, `-c`: Specific columns to compare. If not provided, compares all common columns. Can be used multiple times (e.g., `-c col1 -c col2`).
- `--fuzzy`, `-f`: Threshold for fuzzy matching (0.0 to 1.0). Default is 0.0 (disabled). Useful for detecting renamed keys.
- `--format`: Output format. Options: `rich` (default), `json`, `markdown`, `html`.
- `--output`, `-o`: File path to write the output to. If not specified, prints to stdout.

## Examples

### Basic Comparison
Compare two files using `id` as the key:
```bash
csv-diff diff old.csv new.csv --key id
```

### JSON Output
Generate a JSON report for machine parsing:
```bash
csv-diff diff old.csv new.csv --key id --format json > report.json
```

### Fuzzy Matching
Find matches where the `name` column might have typos (similarity > 0.8):
```bash
csv-diff diff old.csv new.csv --key name --fuzzy 0.8
```

### Select Columns
Compare only `price` and `quantity` columns:
```bash
csv-diff diff old.csv new.csv --key id --columns price --columns quantity
```

### Save HTML Report
```bash
csv-diff diff old.csv new.csv --key id --format html --output diff_report.html
```

## Configuration

The tool uses environment variables for logging configuration (see `.env.example`).
Dependencies are managed via `pyproject.toml`.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
