# Schema Faker CLI

Generate realistic fake data from JSON Schema definitions. Supports nested objects, arrays, enums, and various formats (email, uuid, date, etc.). Output as JSON, CSV, or SQL INSERT statements.

## Overview

Schema Faker CLI is a tool for developers who need to populate databases or test APIs with realistic data based on existing JSON Schemas. Instead of writing custom scripts to generate mock data, you can simply feed your JSON Schema to this tool and get structured data in your desired format.

## Installation

### Prerequisites

- Python 3.10 or higher
- pip

### Install from source

```bash
# Clone the repository (if applicable)
# Navigate to the project directory
cd 114-schema-faker-cli

# Install using Makefile
make install
```

## Usage

The basic command structure is:

```bash
schema-faker generate [OPTIONS]
```

### Options

- `--schema`, `-s`: Path to the JSON Schema file. (Required)
- `--count`, `-c`: Number of items to generate. Default: 1.
- `--format`, `-f`: Output format. Choices: `json`, `csv`, `sql`. Default: `json`.
- `--output`, `-o`: Output file path. If not provided, prints to stdout.
- `--help`: Show help message.

## Examples

### Generate a single JSON object

```bash
schema-faker generate --schema user_schema.json
```

### Generate 100 users in CSV format

```bash
schema-faker generate --schema user_schema.json --count 100 --format csv --output users.csv
```

### Generate SQL INSERT statements

```bash
schema-faker generate --schema product_schema.json --count 50 --format sql --output seed_products.sql
```

## Configuration

The tool relies mainly on CLI arguments. No external configuration file is required for basic usage.

## Architecture

Schema Faker CLI is built with:

- **Click**: For the command-line interface.
- **Faker**: For generating realistic data (names, emails, dates, etc.).
- **Rich**: For beautiful terminal output.

The core logic resides in `SchemaFaker` class which recursively traverses the JSON Schema and maps types and formats to Faker providers. Formatters (`json`, `csv`, `sql`) handle the output generation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.
