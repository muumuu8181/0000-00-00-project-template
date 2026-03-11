# YAML Merger (Go)

A powerful CLI tool for deep merging multiple YAML files with control over array strategies and path-based overrides. Outputs in YAML or JSON.

## Overview

This tool solves the problem of managing configuration scattered across multiple files (e.g., `base.yaml`, `production.yaml`, `secrets.yaml`). It allows you to:
- Deep merge nested maps.
- Choose between appending or replacing arrays.
- Override specific values via command-line arguments.
- Export to JSON for integration with tools like `jq`.

## Installation

### From Source
```bash
git clone https://github.com/generic/yaml-merger.git
cd yaml-merger
make build
# Binary is located at ./yaml-merger
```

### Requirements
- Go 1.21+

## Usage

```bash
./yaml-merger [flags] [files...]
```

### Flags
- `-o, --output <format>`: Output format, either `yaml` (default) or `json`.
- `-a, --array-mode <mode>`: Array merge strategy, either `append` (default) or `replace`.
- `-s, --set <key=value>`: Set a specific value at a dot-notation path. Can be repeated.

## Examples

### 1. Basic Merge
Merge `base.yaml` and `prod.yaml`, outputting YAML.
```bash
./yaml-merger base.yaml prod.yaml
```

### 2. JSON Output
Merge files and output JSON.
```bash
./yaml-merger -o json base.yaml prod.yaml
```

### 3. Array Replacement
Replace arrays instead of appending them.
```bash
./yaml-merger --array-mode replace base.yaml prod.yaml
```

### 4. Overrides
Override a specific key, creating intermediate maps if needed.
```bash
./yaml-merger base.yaml --set "server.port=9090" --set "debug=true"
```

## Configuration

The tool is configured entirely via command-line flags. No config file is required.

## Architecture

The tool consists of:
1.  **CLI Layer (`cmd`)**: Parses arguments using `cobra`.
2.  **Merger Core (`merger`)**: Implements recursive deep merge logic using `reflect` and `yaml.v3`.
3.  **Entry Point (`main`)**: Wires everything together.

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.
