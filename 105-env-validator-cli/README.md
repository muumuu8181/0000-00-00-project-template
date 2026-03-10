# Env Validator CLI

A robust CLI tool to validate `.env` files against a schema definition (JSON) and compare them with `.env.example` files. It ensures your environment variables meet required types, regex patterns, and allowed values.

## Overview

Managing environment variables across multiple environments (dev, staging, prod) can be error-prone. Missing keys, incorrect types, or invalid values often lead to runtime errors.

**Env Validator CLI** solves this by:
- Enforcing a schema for your environment variables.
- Checking for missing keys present in `.env.example`.
- Validating types (int, bool, float, string).
- Validating values against regex patterns or allowed lists.
- providing a simple CLI with rich output.

## Installation

### From Source

```bash
git clone https://github.com/your-repo/env-validator-cli.git
cd env-validator-cli
pip install -e .
```

## Usage

### Validate an environment file

```bash
env-validator validate .env
```

### Validate against a schema

```bash
env-validator validate .env --schema env_schema.json
```

### Validate against an example file

```bash
env-validator validate .env --example .env.example
```

### Validate multiple files

```bash
env-validator validate .env .env.prod --schema env_schema.json
```

### Generate sample configuration

To get started quickly, generate a sample schema and example file:

```bash
env-validator init
```

## Configuration

### Schema Definition (`env_schema.json`)

The schema is a JSON object where keys are environment variable names and values are rule objects.

Supported rule fields:

- `type` (required): `string`, `int`, `bool`, `float`.
- `required` (optional, default: `true`): Boolean indicating if the variable must strictly exist.
- `default` (optional): Default value (informational for validation logic, currently validation checks presence in file).
- `allowed_values` (optional): List of allowed values.
- `regex` (optional): Regex pattern string (only for `string` type).
- `description` (optional): Human-readable description.

#### Example Schema

```json
{
  "PORT": {
    "type": "int",
    "default": 8000
  },
  "DEBUG": {
    "type": "bool"
  },
  "ENV_TYPE": {
    "type": "string",
    "allowed_values": ["dev", "prod", "staging"]
  },
  "DATABASE_URL": {
    "type": "string",
    "regex": "^postgres://.*",
    "required": true
  }
}
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.

## Development

### Prerequisites

- Python 3.9+
- `pip`

### Setup

```bash
make install
```

### Testing

```bash
make test
```

### Linting

```bash
make lint
```
