# Cron Runner Go

A robust cron runner for executing shell commands on schedules with structured logging, output capture, timeout enforcement, overlap prevention, and dead-man-switch alerting.

## Overview

This tool allows you to schedule and execute commands reliably. It addresses common issues with traditional cron jobs, such as:
- **Overlap Prevention**: Avoid running multiple instances of the same job simultaneously.
- **Timeouts**: Enforce maximum execution time for jobs.
- **Structured Logging**: JSON or Text structured logs for easy parsing.
- **Alerting**: Webhook notifications on start, success, and failure.

## Installation

### Prerequisites
- Go 1.24+

### Build from Source
```bash
make build
```
This will produce a binary `bin/cron-runner`.

## Usage

Run the scheduler with a configuration file:
```bash
./bin/cron-runner run --config config.yaml
```

### Environment Variables
- `LOG_LEVEL`: Set log level (`debug`, `info`, `warn`, `error`). Default: `info`.
- `LOG_FORMAT`: Set log format (`text`, `json`). Default: `text`.

## Configuration

Create a `config.yaml` file:

```yaml
global:
  webhook_url: "https://httpbin.org/post" # Optional global webhook for alerts

jobs:
  - name: "backup-db"
    schedule: "0 0 * * *" # Daily at midnight
    command: "pg_dump db > /tmp/backup.sql"
    timeout: 1h
    prevent_overlap: true
    webhook_url: "https://specific-webhook.com" # Overrides global

  - name: "cleanup-logs"
    schedule: "@hourly"
    command: "find /var/log -name '*.log' -mtime +7 -delete"
    timeout: 10m
```

### Job Configuration Options
- `name`: Unique identifier for the job.
- `schedule`: Cron expression (standard or `@hourly`, `@daily`, etc.).
- `command`: Shell command to execute.
- `args`: (Optional) Arguments for the command. If provided, `command` is treated as the executable path and `args` are passed directly, bypassing shell.
- `timeout`: Maximum duration (e.g., `1h`, `10m`, `30s`).
- `webhook_url`: (Optional) URL to send start/success/failure notifications.
- `prevent_overlap`: If `true`, skips execution if the previous run is still active.

## Examples

### Running a simple job every minute
Config:
```yaml
jobs:
  - name: "hello-world"
    schedule: "* * * * *"
    command: "echo 'Hello World'"
```

Command:
```bash
./bin/cron-runner run -c config.yaml
```

Log Output:
```text
time=2024-05-20T10:00:00.000Z level=INFO msg="starting job" job=hello-world command="echo 'Hello World'"
time=2024-05-20T10:00:00.005Z level=INFO msg="job completed successfully" job=hello-world
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.
