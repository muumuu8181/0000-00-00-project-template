# Architecture

This document describes the design and components of the Batch DNS Resolver.

## Component Overview

The application is structured as a CLI tool built with `cobra`. It follows a pipeline architecture where domains are read from a file, processed concurrently by a worker pool, and results are formatted for output.

### Components

1.  **CLI (Command Layer)** (`src/cmd`):
    *   Parses command-line arguments and flags (input file, concurrency, output format).
    *   Initializes the `Runner`.
    *   Handles signal interrupts for graceful shutdown.

2.  **Runner (Orchestration Layer)** (`src/runner`):
    *   Manages the lifecycle of the resolution process.
    *   Implements a **Worker Pool** pattern.
    *   Reads domains from the input source.
    *   Distributes tasks to workers via channels.
    *   Collects results via a result channel.

3.  **Resolver (Core Logic Layer)** (`src/resolver`):
    *   Wraps the standard `net.Resolver`.
    *   Provides a unified interface `Resolve(ctx, domain, types)` to query multiple record types (A, AAAA, MX, TXT, CNAME, NS).
    *   Returns structured `DNSResult` objects.

4.  **Output (Presentation Layer)** (`src/output`):
    *   Formatters for JSON and Table output.
    *   Receives `DNSResult` and renders it to `stdout`.

## Data Flow

```mermaid
graph TD
    User[User] -->|Run Command| CLI
    CLI -->|Config| Runner
    Runner -->|Read File| InputFile[hosts.txt]
    Runner -->|Dispatch Domain| WorkerPool
    WorkerPool -->|Resolve(domain)| Resolver
    Resolver -->|DNS Query| DNS[DNS Server]
    DNS -->|DNS Response| Resolver
    Resolver -->|Result| WorkerPool
    WorkerPool -->|Result Channel| OutputFormatter
    OutputFormatter -->|Print| Stdout[Console]
```

## Concurrency Model

*   **Producer-Consumer Pattern**: The main goroutine reads the file line-by-line and sends domains to a buffered `jobs` channel.
*   **Worker Pool**: A fixed number of worker goroutines (configurable via `--concurrency`) consume from the `jobs` channel.
*   **Synchronization**: A `sync.WaitGroup` tracks active workers. Results are sent to a `results` channel which is consumed by a dedicated output writer goroutine.

## Design Decisions

1.  **Standard Library `net`**: Chosen for robustness and cross-platform compatibility. It uses the system's resolver configuration (e.g., `/etc/resolv.conf`), which is usually desired behavior.
2.  **Worker Pool**: Essential for batch processing to control resource usage (file descriptors, network sockets) and avoid overwhelming the local resolver or network.
3.  **Interface-based Design**: The `Resolver` is defined as an interface to allow easy mocking in unit tests.
