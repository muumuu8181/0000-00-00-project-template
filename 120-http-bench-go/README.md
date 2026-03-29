# 120-http-bench-go

A simple, concurrent HTTP load testing tool written in Go.

## Overview

`http-bench-go` is designed to simulate HTTP traffic to test the performance and stability of web services. It provides configurable concurrency, request rate, and duration, reporting latency percentiles and error rates.

## Installation

### Prerequisites
- Go 1.20+
- `golangci-lint` (optional, for development)

### Build
```bash
# Clone the repository
git clone <repo_url>
cd 120-http-bench-go

# Build binary
make build

# Output binary will be in bin/http-bench
```

## Usage

```bash
./bin/http-bench --url <URL> [flags]
```

### Options

- `--url` (required): Target URL.
- `--concurrency`, `-c` (default: 10): Number of concurrent workers.
- `--duration`, `-z` (default: 30s): Test duration (e.g., 10s, 1m).
- `--rate`, `-q` (default: 100): Requests per second limit (0 for unlimited).
- `--header`, `-H` (optional): Custom headers (e.g., "Authorization: Bearer token"). Can be repeated.

## Examples

Run a test for 10 seconds with 50 concurrent users:
```bash
./bin/http-bench --url http://localhost:8080 --concurrency 50 --duration 10s
```

Run with custom headers:
```bash
./bin/http-bench --url http://api.example.com --header "Authorization: Bearer xyz" --header "Content-Type: application/json"
```

## Configuration

See `.env.example` for environment variable configuration, though flags are preferred.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on internal design.
