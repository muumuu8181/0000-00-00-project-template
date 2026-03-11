# Architecture

This document describes the design and components of `cron-runner-go`.

## Component Overview

The system is composed of four main components:

1.  **Config**: Loads and parses configuration.
2.  **Runner**: Executes jobs, manages state (overlap, timeout).
3.  **Scheduler**: Schedules jobs using cron expressions.
4.  **Alert**: Sends webhook notifications.

```mermaid
graph TD
    CLI[CLI (Cobra)] --> Config[Config Loader]
    CLI --> Scheduler[Scheduler (Cron)]
    Scheduler --> Runner[Runner (Job Exec)]
    Runner -->|Success/Fail| Alert[Alert (Webhook)]
    Runner -->|Output| Log[Structured Log (slog)]
```

### 1. Configuration (`src/config`)
- Uses `gopkg.in/yaml.v3` for parsing YAML.
- Defines strict structs for `JobConfig` and `GlobalConfig`.
- Validates schedule format and required fields.

### 2. Job Runner (`src/runner`)
- Encapsulates job execution logic.
- Uses `os/exec` with `context.Context` for timeout control.
- Maintains job state (`Status`, `LastRun`, `LastResult`) protected by `sync.Mutex`.
- Captures `stdout` and `stderr` combined for simplicity (stored in `Job.Output`).
- Handles overlap prevention logic: checks `Status` before running if `PreventOverlap` is true.

### 3. Scheduler (`src/scheduler`)
- Uses `robfig/cron` for reliable scheduling.
- Wraps `Runner.Run()` calls.
- Initiates alerting (Start, Success, Failure) via `src/alert`.
- Supports graceful shutdown via context cancellation signals.

### 4. Alerting (`src/alert`)
- Sends JSON payloads to configured Webhook URLs.
- Payload includes job name, status, timestamp, output, and error message.
- Non-blocking (runs in goroutine) to avoid stalling the scheduler.

## Key Design Decisions

- **State Management**: Each job is stateful (mutex-protected) to allow for overlap checking.
- **Context-Based Timeouts**: Utilizing Go's `context` package ensures clean process termination on timeout.
- **Structured Logging**: `log/slog` is used throughout for consistent log format, configurable via environment variables.
- **Separation of Concerns**: The runner knows how to run a job, but the scheduler decides *when* to run it and how to alert about it.
