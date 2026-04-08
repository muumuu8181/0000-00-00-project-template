# Git Stats Analyzer (Go)

Analyze a git repository and output detailed statistics including commit frequency, file churn, hotspots, and line changes over time.

## Overview

This tool provides insights into the activity and health of a Git repository. It helps developers and managers understand development patterns, identify active contributors, and spot frequently modified files (hotspots) that might be prone to bugs.

Key Features:
- **Commit Frequency**: Visualize activity by author and date.
- **File Churn**: Identify which files are changed most often.
- **Hotspots**: Highlight critical files that see heavy modification.
- **Line Changes**: Track lines added and deleted over time.
- **Flexible Output**: Generate JSON for integration or formatted tables for terminal viewing.

## Installation

### Prerequisites
- Go 1.20+
- Make (optional, for building)

### Build from Source
```bash
git clone https://github.com/jules/126-git-stats-go.git
cd 126-git-stats-go
make build
# The binary will be at ./bin/126-git-stats-go
```

## Usage

Run the tool by pointing it to a local git repository.

```bash
./bin/126-git-stats-go [repo-path] [flags]
```

### Options

| Flag | Description | Default |
|------|-------------|---------|
| `--format` | Output format: `json` or `table` | `table` |
| `--since` | Analyze commits since this date (YYYY-MM-DD) | (start of repo) |
| `--until` | Analyze commits until this date (YYYY-MM-DD) | (now) |
| `--help` | Show help message | |

## Examples

### Basic Usage (Table Output)
Analyze the current directory:
```bash
./bin/126-git-stats-go .
```

### JSON Output
Generate a JSON report for a specific repo:
```bash
./bin/126-git-stats-go /path/to/my-repo --format json > report.json
```

### Date Range Analysis
Analyze activity in the last month:
```bash
./bin/126-git-stats-go . --since 2023-10-01
```

## Configuration

Configuration is currently handled entirely via command-line flags.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design, component breakdown, and data flow.

## License

MIT
