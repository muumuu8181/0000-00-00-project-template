# Process Watcher

A Go-based process monitoring tool that automatically restarts a process when files change or when it crashes. It also sends webhook notifications on state changes.

## Overview

Process Watcher is designed to keep a command running indefinitely, restarting it if it crashes or if watched files are modified. It is suitable for development environments (auto-restart servers) or simple production monitoring.

### Features
- **Auto-restart on crash**: Automatically restarts the process if it exits unexpectedly.
- **File watching**: Monitors specified files or directories and restarts the process on changes.
- **Configurable**: Supports configuration via JSON file or environment variables.
- **Webhooks**: Sends notifications to a URL on start, exit, or error.
- **Debouncing**: Prevents rapid restarts during bulk file updates.

## Installation

### Prerequisites
- Go 1.20 or later

### Build from Source
```bash
git clone <repository-url>
cd 121-process-watcher-go
go build -o process-watcher src/main.go
```

## Usage

Run the `process-watcher` binary with the `start` command.

```bash
./process-watcher start --config config.json
```

### Commands

- `start`: Starts watching a process.
  - `-c, --config`: Path to configuration file (optional).
- `help`: Display help information.

## Examples

### Basic Usage
Start a process defined in environment variables:
```bash
export COMMAND="./my-app"
export PROCESS_NAME="MyApp"
./process-watcher start
```

### With Configuration File
Create a `config.json` and run:
```bash
./process-watcher start -c config.json
```

## Configuration

Configuration can be provided via a JSON file or environment variables. Environment variables take precedence.

### Config File (JSON)
```json
{
  "process_name": "MyService",
  "command": "./my-service",
  "args": ["--port", "8080"],
  "watch_files": ["./src", "./config"],
  "restart_delay": 5,
  "max_restarts": 10,
  "webhook_url": "https://hooks.slack.com/services/..."
}
```

### Environment Variables
- `PROCESS_NAME`: Name of the process (for logging).
- `COMMAND`: The command to execute.
- `ARGS`: Space-separated arguments.
- `WATCH_FILES`: Comma-separated list of paths to watch.
- `RESTART_DELAY`: Delay in seconds before restarting on crash.
- `MAX_RESTARTS`: Maximum number of restarts.
- `WEBHOOK_URL`: URL for notifications.

## Architecture

The system consists of:
1.  **CLI**: Entry point using Cobra.
2.  **ProcessManager**: Handles process lifecycle and crash recovery.
3.  **FileWatcher**: Monitors file changes using `fsnotify` and triggers restarts.
4.  **Config**: Loads settings.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.

## License

MIT License. See [LICENSE](LICENSE) for details.
