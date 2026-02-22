# Architecture

## Overview
The Port Scanner is designed as a concurrent, modular tool using Go's concurrency primitives (goroutines and channels). It separates concerns into clear packages: configuration/CLI, scanning logic, and output formatting.

## Component Diagram
```
+----------------+       +-------------------+       +-------------------+
|      CLI       | ----> |      Scanner      | ----> |      Worker       |
| (src/cmd/root) |       | (src/scanner)     |       | (src/scanner)     |
+----------------+       +-------------------+       +-------------------+
        ^                          |                           |
        |                          | Spawns                    | Scans
        |                          v                           v
  User Inputs                Worker Pool                 Target Host
(Flags/Args)               (Channels)                 (net.Dial)
                                   |                           |
                                   | Results                   | Connect/Read
                                   v                           v
                         +-------------------+       +-------------------+
                         |      Output       | <---- |      Model        |
                         | (src/output)      |       | (src/model)       |
                         +-------------------+       +-------------------+
```

## Flow Description
1.  **CLI Initialization**: The user invokes the tool via `portscanner` command with flags (host, ports, etc.).
    -   Inputs are validated (port ranges, timeouts).
    -   A `ScanConfig` object is created.
2.  **Scanner Orchestration**: `Scanner.Scan()` is called with the config.
    -   It initializes a `WorkerPool` with the specified concurrency.
    -   A "Producer" goroutine iterates over the port list and pushes `ScanJob`s to the `Jobs` channel.
3.  **Concurrent Execution**:
    -   Worker goroutines pull jobs from the `Jobs` channel.
    -   Each worker attempts to connect to the target port using `net.DialTimeout`.
    -   If successful (Open), it performs banner grabbing (for TCP).
    -   Results (`ScanResult`) are sent to the `Results` channel.
4.  **Result Collection**:
    -   The main thread (or a consumer goroutine) reads from the `Results` channel.
    -   Open ports are aggregated into a list.
5.  **Output Generation**:
    -   The aggregated results are passed to the `output` package.
    -   Data is formatted as JSON, CSV, or Text table and written to stdout.

## Design Decisions
-   **Concurrency Model**: Used a worker pool pattern to limit the number of concurrent open file descriptors (connections), preventing resource exhaustion on the scanning machine.
-   **Channel-based Communication**: Decoupled job submission from execution and result collection, allowing for streaming processing (though currently aggregated for sorting/formatting).
-   **Standard Library**: Relied primarily on `net` package for portability and simplicity, avoiding raw socket complexities unless necessary (which keeps it cross-platform without root privileges for basic scanning).
-   **Modular Output**: Separated formatting logic to easily support new formats (e.g., XML, YAML) in the future.
-   **Strict Typing**: Used Go structs for all data passing to ensure type safety and clear contracts between components.
