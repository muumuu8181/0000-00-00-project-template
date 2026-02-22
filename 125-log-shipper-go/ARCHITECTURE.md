# Architecture

This document describes the design and components of `log-shipper`.

## Components

The system is designed as a pipeline of independent components, facilitating testing and extensibility.

### 1. Tailer (Input)
- **Role:** Watches a file for changes and reads new lines.
- **Tech:** Uses `fsnotify` for efficient file system events.
- **Rotation Handling:** Detects file rotation (Rename/Create) and seamlessly reopens the new file.
- **Persistence:** Maintains a `.cursor` file to save the current read offset. On restart, it resumes from the last known position.

### 2. Processor (Filter)
- **Role:** Parses raw log lines and applies filters.
- **Filters:**
  - **Regex:** Rejects lines that don't match a configured regex.
  - **Level:** Parses log levels (INFO, ERROR, etc.) and filters based on severity.
- **Output:** Transforms raw strings into structured `LogEntry` objects.

### 3. Buffer (Queue)
- **Role:** Holds log entries in memory before shipping.
- **Design:** Thread-safe slice protected by a mutex.
- **Purpose:** Decouples the fast producer (Tailer) from the potentially slow consumer (Shipper). Allows retries on network failure without data loss (up to buffer capacity).

### 4. Shipper (Output)
- **Role:** Sends batches of logs to the configured destination.
- **Implementations:**
  - `HttpShipper`: POSTs JSON batches to a URL. Includes retry logic.
  - `FileShipper`: Appends JSON lines to a file.
  - `SyslogShipper`: Sends logs to a syslog daemon (UDP/TCP).

## Data Flow Diagram

```mermaid
graph LR
    LogFile[Log File] -->|fsnotify| Tailer
    Tailer -->|Raw Line| Processor
    Processor -->|LogEntry| Buffer
    Buffer -->|Batch| Shipper
    Shipper -->|JSON| HTTP[HTTP API]
    Shipper -->|Line| File[Output File]
    Shipper -->|Msg| Syslog[Syslog Daemon]
```

## Design Decisions

### Why `fsnotify`?
Standard polling is inefficient and slow. `fsnotify` uses OS-level events (inotify on Linux) to react immediately to file writes.

### Why In-Memory Buffer?
To handle temporary network glitches without blocking the tailing process. If the HTTP endpoint is down, logs accumulate in memory until they can be shipped.
*Future Improvement:* Persistent disk buffer for higher durability.

### Why Offset Persistence?
To ensure no logs are missed if the shipper process restarts. The offset is saved after every successful read (or batch).

### Error Handling
- Network errors trigger a retry loop (via the main loop's backoff).
- Malformed logs are skipped or logged to stderr.
- The application attempts to shut down gracefully on SIGINT/SIGTERM, flushing remaining logs.
