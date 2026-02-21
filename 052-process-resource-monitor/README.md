# Process Resource Monitor

A real-time system process monitor in the terminal, showing CPU, memory, disk, and network usage per process with sortable columns, kill command, and sparkline history.

## Features

- Real-time monitoring of system processes.
- CPU, Memory, Disk, and Network usage statistics per process.
- Sortable columns (PID, Name, CPU%, Memory%).
- Sparkline history for CPU and Memory usage.
- Kill process command.
- Strict type checking and linting.

## Tech Stack

- Python 3.10+
- Textual
- psutil
- Rich

## Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    make install
    ```

## Usage

Run the application:
```bash
make run
```

## Development

Run tests:
```bash
make test
```

Run linting and type checking:
```bash
make lint
```

## License

MIT
