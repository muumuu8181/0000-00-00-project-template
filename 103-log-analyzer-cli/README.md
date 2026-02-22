# Log Analyzer CLI

A powerful command-line tool for parsing and analyzing various log formats (JSON, Apache, Nginx, Custom Regex).

## Overview

This tool helps developers and system administrators quickly gain insights from application logs. It supports calculating error rates, response time percentiles, identifying top endpoints, and detecting anomalies. It is built with Python, using Click for the CLI and Rich for formatted output.

**Features:**
- **Multiple Formats:** Supports JSON, Apache (Common/Combined), Nginx, and custom Regex formats.
- **Metrics Calculation:** Error rates, response time percentiles (p50, p95, p99), and top endpoints.
- **Anomaly Detection:** Alerts on high error rates or high latency based on configurable thresholds.
- **Pretty Output:** Formatted tables and progress indicators using `rich`.

## Installation

### Prerequisites
- Python 3.8+
- `pip`

### Install Dependencies

```bash
cd 103-log-analyzer-cli
pip install -e .
```

To install development dependencies (for testing):

```bash
make install
```

## Usage

Run the tool using the `log-analyzer` command (if installed) or via Python module.

```bash
log-analyzer [LOGFILE] [OPTIONS]
```

Or directly via python:

```bash
python -m log_analyzer.cli [LOGFILE] [OPTIONS]
```

### Arguments

- `LOGFILE`: Path to the log file to analyze.

### Options

- `--format`, `-f`: Log format type. Choices: `json`, `apache`, `nginx`, `regex`. Default: `nginx`.
- `--pattern`, `-p`: Custom regex pattern (required if format is `regex`). Must include named groups: `timestamp`, `method`, `path` (or `request`), `status`, `size`.
- `--threshold-error`: Error rate threshold (%) for anomaly detection. Default: `5.0`.
- `--threshold-latency`: P95 Latency threshold (ms) for anomaly detection. Default: `500.0`.
- `--help`: Show this message and exit.

## Examples

### 1. Analyze Nginx Logs (Default)

```bash
log-analyzer /var/log/nginx/access.log
```

### 2. Analyze Apache Logs

```bash
log-analyzer /var/log/apache2/access.log --format apache
```

### 3. Analyze JSON Logs

```bash
log-analyzer app.json --format json
```

### 4. Custom Regex Parsing

For a log line like: `[2023-03-15 10:00:00] GET /api/v1/users 200 1024 45ms`

```bash
log-analyzer custom.log --format regex --pattern '^\[(?P<timestamp>.*?)\] (?P<method>\w+) (?P<path>\S+) (?P<status>\d+) (?P<size>\d+) (?P<response_time>[\d.]+)ms'
```

### 5. Custom Thresholds

```bash
log-analyzer access.log --threshold-error 2.0 --threshold-latency 300
```

## Configuration

This tool is primarily configured via command-line arguments. However, for development, you can use the `Makefile` for common tasks.

### Environment Variables
For custom regex patterns that are complex, you might prefer storing them in an environment variable and passing it to the command, though direct support is via `--pattern`.

Example using environment variable in bash:

```bash
export MY_PATTERN='...'
log-analyzer custom.log --format regex --pattern "$MY_PATTERN"
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal components and data flow.

### Directory Structure

```
103-log-analyzer-cli/
├── src/
│   └── log_analyzer/    # Source code
│       ├── cli.py       # Entry point
│       ├── parsers.py   # Log parsing logic
│       ├── analyzer.py  # Metrics calculation
│       └── models.py    # Data models
├── tests/               # Test suite
├── pyproject.toml       # Project configuration
└── Makefile             # Development tasks
```
