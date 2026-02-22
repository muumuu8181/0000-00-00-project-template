# Log Aggregator CLI

## Overview

**Log Aggregator CLI** is a robust tool designed to aggregate, correlate, and visualize logs from diverse sources including files, Docker containers, and systemd journals. It excels at parsing both structured (JSON) and unstructured logs, enabling developers to trace requests across multiple services using Trace IDs.

**Key Features:**
- **Multi-Source Aggregation**: Combine logs from files, Docker, and Journald in one view.
- **Trace Correlation**: Automatically group logs by `trace_id` to visualize request flows.
- **Flexible Filtering**: Filter by log level, time range, source, or trace ID.
- **Rich Output**: Beautiful console tables, structured JSON export, or comprehensive HTML reports.
- **High Performance**: Built with **Polars** for fast processing of large log volumes.

## Installation

### Prerequisites
- Python 3.10 or higher.
- `docker` CLI (optional, for container logs).
- `journalctl` (optional, for system logs).

### Steps

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd 176-log-aggregator-cli
   ```

2. **Install:**
   ```bash
   make install
   ```
   Or manually:
   ```bash
   pip install .
   ```

## Usage

The main command is `aggregate`.

```bash
log-aggregator aggregate [OPTIONS]
```

### Options

| Option | Short | Description |
|--------|-------|-------------|
| `--file` | `-f` | Path to a log file. Can be specified multiple times. |
| `--docker` | `-d` | Docker container ID or name. Can be specified multiple times. |
| `--journald` | `-j` | Systemd unit name (e.g., `nginx`). Can be specified multiple times. |
| `--output` | `-o` | Path to the output file (for JSON/HTML). |
| `--format` | `-F` | Output format: `console` (default), `json`, or `html`. |
| `--level` | `-l` | Filter logs by level (e.g., `ERROR`, `WARN`). |
| `--trace-id` | `-t` | Filter logs by a specific Trace ID. |
| `--source-filter` | `-s` | Filter source names by substring match. |

## Examples

### 1. Basic Console Aggregation
Aggregate logs from a local file and a running Docker container:
```bash
log-aggregator aggregate -f ./logs/app.log -d my-web-service
```

### 2. Trace Investigation (HTML Report)
Generate an HTML report for a specific request trace:
```bash
log-aggregator aggregate \
  -f ./logs/app.log \
  -d my-web-service \
  -t "req-12345-xyz" \
  -F html \
  -o trace_report.html
```

### 3. Systemd Error Monitoring
Check for errors in the Nginx service:
```bash
log-aggregator aggregate -j nginx -l ERROR
```

### 4. JSON Export
Export filtered logs to JSON for further analysis:
```bash
log-aggregator aggregate -f server.log -l WARN -F json -o warnings.json
```

## Configuration

The tool is primarily configured via command-line arguments. However, you can set up environment variables for defaults if you extend the tool.
See `.env.example` for reference.

- `LOG_DIR`: Base directory for log files (future extension).
- `OUTPUT_FORMAT`: Default output format preference.

## Architecture

The tool uses a modular architecture:
- **Sources**: Adapters for File, Docker, and Journald.
- **Processor**: Polars-based engine for high-performance filtering and grouping.
- **Exporter**: JSON and Jinja2-based HTML generators.

For a detailed breakdown, see [ARCHITECTURE.md](ARCHITECTURE.md).
