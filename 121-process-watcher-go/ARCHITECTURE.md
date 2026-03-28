# Architecture

This document describes the high-level architecture of `121-process-watcher-go`.

## Components

The system is composed of four main packages:

1.  **`cmd` (CLI)**: Handles command-line argument parsing and application entry point using `cobra`.
2.  **`config`**: Responsible for loading configuration from JSON files and environment variables.
3.  **`process` (ProcessManager)**: Manages the lifecycle of the external process. It handles starting, stopping, restarting, and crash recovery. It also dispatches webhook notifications.
4.  **`watcher` (FileWatcher)**: Monitors file system events using `fsnotify` and triggers restarts when changes are detected.

## Data Flow

```mermaid
graph TD
    A[CLI Entry] --> B[Load Config]
    B --> C[Init ProcessManager]
    B --> D[Init FileWatcher]
    C --> E[Start Process Loop]
    D --> F[Start Watcher Loop]
    F -- File Change --> G[Debounce]
    G -- Trigger --> H[ProcessManager.Restart]
    E -- Crash/Exit --> I[Restart Logic]
    I -- Retry --> E
    H -- Manual Restart --> E
```

## Detailed Design

### Process Manager
The `ProcessManager` runs the target command in a background goroutine. It uses `os/exec` to spawn the process and `syscall` to send signals.
- **Monitoring**: It blocks on `cmd.Wait()` to detect when the process exits.
- **Recovery**: If the process exits unexpectedly, it checks the `MaxRestarts` counter. If below the limit, it waits for `RestartDelay` and then restarts the process.
- **Notifications**: On state changes (start, exit, error), it sends a JSON payload to the configured `WebhookURL`.

### File Watcher
The `FileWatcher` uses `fsnotify` to listen for file system events on specified paths.
- **Debouncing**: To prevent rapid restarts during bulk file operations (e.g., `git pull`), it uses a 500ms debounce timer. The restart is only triggered after the file system has been quiet for 500ms.

### Configuration
Configuration is loaded with the following precedence:
1.  Environment Variables
2.  JSON Config File
3.  Default Values

## Directory Structure

- `src/cmd`: CLI commands (`start`, `root`).
- `src/config`: Configuration struct and loading logic.
- `src/process`: Process management logic.
- `src/watcher`: File watching logic.
- `tests`: Integration tests.
