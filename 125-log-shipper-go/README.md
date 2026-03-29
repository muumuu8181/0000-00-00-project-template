# Log Shipper (Go)

A lightweight, robust log shipping tool written in Go. It tails log files, filters entries, and ships them to remote endpoints (HTTP, Syslog, or File). Designed to be resilient with buffering and restart recovery.

## Overview

Log Shipper solves the problem of aggregating logs from distributed systems. It runs as a sidecar or background process, monitoring log files in real-time.

**Features:**
- **Real-time Tailing:** efficient file watching using `fsnotify`.
- **Filtering:** Filter logs by level (INFO, ERROR, etc.) or Regex.
- **Buffering:** In-memory buffering to handle network hiccups.
- **Reliability:** Saves file offsets to recover from restarts without data loss.
- **Multiple Outputs:** HTTP (JSON), Syslog, and File output support.

## Installation

### From Source

```bash
git clone <repo-url>
cd 125-log-shipper-go
make build
```

This will generate the `log-shipper` binary.

## Usage

Run the binary with the desired flags.

```bash
./log-shipper --log-file /path/to/app.log --target-url http://localhost:8080/logs
```

### Commands & Flags

| Flag | Description | Default |
|------|-------------|---------|
| `--log-file` | Path to the log file to tail (Required) | - |
| `--ship-mode` | Shipping mode: `http`, `file`, `syslog` | `http` |
| `--target-url` | Target URL for HTTP mode | - |
| `--output-file` | Output file path for File mode | - |
| `--syslog-addr` | Syslog address (e.g., `127.0.0.1:514`) | - |
| `--log-level` | Minimum log level to ship (DEBUG, INFO, WARN, ERROR) | `INFO` |
| `--filter-regex` | Optional regex to filter log lines | - |

## Examples

### 1. Ship to HTTP Endpoint

Ship all logs from `app.log` to a REST API.

```bash
./log-shipper \
  --log-file ./app.log \
  --ship-mode http \
  --target-url https://api.example.com/logs
```

### 2. Filter Errors Only

Ship only error logs to a file for auditing.

```bash
./log-shipper \
  --log-file ./app.log \
  --ship-mode file \
  --output-file ./errors.log \
  --log-level ERROR
```

### 3. Regex Filtering

Ship logs containing "Login failed".

```bash
./log-shipper \
  --log-file ./auth.log \
  --ship-mode syslog \
  --syslog-addr 192.168.1.50:514 \
  --filter-regex "Login failed"
```

## Configuration

Configuration can be set via command-line flags (highest priority) or environment variables.

| Env Variable | Flag Equivalent | Description |
|--------------|-----------------|-------------|
| `LOG_FILE` | `--log-file` | Source log file |
| `TARGET_URL` | `--target-url` | HTTP endpoint |
| `LOG_LEVEL` | `--log-level` | Filter level |
| `FILTER_REGEX` | `--filter-regex` | Regex filter |
| `SHIP_MODE` | `--ship-mode` | Output mode |
| `OUTPUT_FILE` | `--output-file` | File output path |
| `SYSLOG_ADDR` | `--syslog-addr` | Syslog address |

See `.env.example` for a template.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on internal design.
