# Config Validator (Go)

A robust CLI tool to validate YAML, JSON, and TOML configuration files against JSON Schemas or custom Go struct validators. It supports multi-environment profiles and reports all validation errors at once.

## Overview
Configuration files are prone to errors. This tool ensures your config files (YAML/JSON/TOML) match a defined schema before your application starts. It allows:
- Validating generic structures using JSON Schema.
- Validating specific profiles (e.g., `development`, `production`) within a single file.
- Using custom Go struct validators (extensible).

## Installation

### From Source
Requirements: Go 1.18+

```bash
git clone <repo-url>
cd 129-config-validator-go
go build -o config-validator src/main.go
# Move to your PATH
mv config-validator /usr/local/bin/
```

### Using Makefile
```bash
make build
```

## Usage

```bash
config-validator validate [flags]
```

### Flags
- `-c, --config`: Path to the configuration file (Required). Supported formats: `.json`, `.yaml`, `.yml`, `.toml`.
- `-s, --schema`: Path to the JSON Schema file.
- `-p, --profile`: Profile key to validate (e.g., `dev` in a multi-profile YAML).
- `-v, --validator`: Name of a registered custom Go struct validator (e.g., `example-config`).

## Examples

### 1. Basic Schema Validation
Validate `config.yaml` against `schema.json`:
```bash
./config-validator validate -c config.yaml -s schema.json
```

### 2. Multi-Env Profile Validation
Given `config.yaml`:
```yaml
development:
  port: 8080
production:
  port: 80
```
Validate only the `production` section:
```bash
./config-validator validate -c config.yaml -s schema.json -p production
```

### 3. Custom Struct Validation
Validate against the built-in `example-config` validator:
```bash
./config-validator validate -c config.json -v example-config
```

## Configuration
The tool itself is stateless and configured via CLI flags.
Environment variables loaded from `.env` are not used by the validator logic itself but provided for convenience if extended.

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
