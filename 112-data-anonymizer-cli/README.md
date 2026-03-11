# Data Anonymizer CLI

Anonymize PII in CSV/JSON datasets.

## Overview

Data Anonymizer CLI is a Python-based tool designed to help developers and data scientists sanitize datasets by masking or removing Personally Identifiable Information (PII). It supports CSV and JSON formats and is configurable via YAML rules, ensuring reproducibility through seeding.

## Installation

### Prerequisites
- Python 3.10+

### Steps
1. Clone the repository.
2. Navigate to `112-data-anonymizer-cli`.
3. Run `make install`.

```bash
cd 112-data-anonymizer-cli
make install
```

## Usage

The CLI provides a single command `anonymize`.

```bash
anonymize [INPUT_FILE] [OUTPUT_FILE] --config [CONFIG_FILE] [OPTIONS]
```

### Options
- `--config, -c`: Path to YAML configuration file (Required).
- `--format, -f`: Input/Output format (`csv` or `json`). Defaults to file extension if not provided.
- `--help`: Show help message.

### Examples

**Anonymize a CSV file:**
```bash
anonymize data/users.csv data/users_safe.csv --config config.yaml
```

**Anonymize a JSON file:**
```bash
anonymize data/users.json data/users_safe.json --config config.yaml
```

**Force format:**
```bash
anonymize data/users.txt data/users_safe.txt --config config.yaml --format csv
```

## Configuration

The configuration file is a YAML document defining transformation rules.

### Structure

```yaml
seed: 42  # Seed for reproducible fake data (default: 42)
rules:
  - column: "email"
    action: "mask_email"
  - column: "name"
    action: "fake_name"
  - column: "user_id"
    action: "hash"
  - column: "phone"
    action: "fake_phone"
  - column: "salary"
    action: "drop"
  - column: "status"
    action: "replace"
    value: "active"
```

### Actions
- `mask_email`: Masks email characters (e.g., `j***@example.com`).
- `hash`: Replaces value with its SHA256 hash.
- `fake_name`: Generates a fake name using Faker.
- `fake_phone`: Generates a fake phone number using Faker.
- `drop`: Removes the column from the dataset.
- `replace`: Replaces the value with a static `value` provided in the config.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
