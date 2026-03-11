# JSON Formatter (jsonfmt)

`jsonfmt` is a robust Go-based CLI tool to format, validate, minify, and colorize JSON data. It supports `jq`-like field extraction and JSON Schema validation.

## Overview

Working with JSON in the terminal can be cumbersome. `jsonfmt` provides a unified toolset to:
-   Pretty print JSON for readability.
-   Minify JSON for storage or transmission.
-   Validate JSON syntax and structure against a schema.
-   Extract specific fields without complex `jq` syntax.
-   Colorize output for better visualization.

## Installation

### From Source

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd 122-json-formatter-go
    ```

2.  Build the binary:
    ```bash
    make build
    ```

3.  The binary will be located at `bin/jsonfmt`.

### Requirements

-   Go 1.21+

## Usage

```bash
jsonfmt [file] [flags]
```

### Flags

-   `-c, --color`: Colorize output (auto-detected by default).
-   `-e, --extract string`: Extract value by path (e.g. `key.0.subkey`).
-   `-i, --indent string`: Indent string (default 2 spaces).
-   `-m, --minify`: Minify output.
-   `-s, --schema string`: Validate against JSON schema file.

## Examples

### Pretty Print
```bash
echo '{"a":1}' | bin/jsonfmt
# Output:
# {
#   "a": 1
# }
```

### Minify
```bash
echo '{"a": 1}' | bin/jsonfmt -m
# Output: {"a":1}
```

### Extract Field
```bash
echo '{"users":[{"name":"Alice"}]}' | bin/jsonfmt -e users.0.name
# Output: "Alice"
```

### Validate with Schema
```bash
bin/jsonfmt input.json -s schema.json
```

## Configuration

Configuration is primarily handled via command-line flags. Environment variables are not currently used for logic configuration.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
