# Architecture

This document describes the high-level architecture of the `http-bench-go` tool.

## Components

### 1. CLI Entry Point (`src/cmd`)
- Utilizes `spf13/cobra` for command-line argument parsing.
- Validates inputs (URL, concurrency, etc.).
- Initializes the Load Generator.

### 2. Load Generator (`src/loadgen`)
- **Worker Pool Pattern**: Spawns `N` goroutines (concurrency) that consume work or run in a loop until the duration expires.
- **Rate Limiting**: Uses a token bucket or ticker to control request rate across all workers.
- **HTTP Client**: A custom `http.Client` with optimized transport settings (e.g., `MaxIdleConns`, `DisableKeepAlives` configuration).
- **Context Management**: Handles test duration and cancellation via `context.Context`.

### 3. Statistics Collector (`src/stats`)
- **Thread-Safe Collection**: Uses `sync.Mutex` or atomic operations to aggregate results from workers.
- **Metrics**:
  - Latency (min, max, mean).
  - Percentiles (p50, p95, p99) using a histogram or sorting approach.
  - Error counts and rate.
  - Throughput (requests per second).

### 4. Reporting (`src/report`)
- Formats the collected statistics into a human-readable table/summary printed to stdout.

## Data Flow

1. User runs `http-bench --url ...`
2. `cmd` parses flags and creates a `LoadGenerator` config.
3. `LoadGenerator` starts `Stats` collector.
4. `LoadGenerator` spawns `N` workers.
5. Workers send HTTP requests in a loop, respecting the rate limiter.
6. Workers send results (duration/error) to `Stats` collector.
7. After duration expires, `LoadGenerator` stops workers.
8. `Stats` calculates final metrics.
9. `Report` prints the metrics.
