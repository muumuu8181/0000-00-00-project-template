# Port Scanner

## Overview
Port Scanner is a fast, concurrent TCP/UDP port scanner written in Go. It is designed to quickly scan a large number of ports while respecting concurrency limits and providing detailed output (including service identification and banner grabbing). It supports multiple output formats (JSON, CSV, Text) for easy integration with other tools.

## Installation

### Prerequisites
- Go 1.21 or later
- Make

### Steps
1.  Clone the repository:
    ```bash
    git clone https://github.com/user/116-port-scanner-go.git
    cd 116-port-scanner-go
    ```
2.  Build the binary:
    ```bash
    make build
    ```
    The binary will be created at `bin/portscanner`.
3.  (Optional) Install dependencies manually:
    ```bash
    go mod download
    ```

## Usage
The tool is executed via the command line interface (CLI).

```bash
./bin/portscanner [flags]
```

### Examples
- **Basic scan:**
    ```bash
    ./bin/portscanner --host example.com
    ```
- **Scan specific ports:**
    ```bash
    ./bin/portscanner --host example.com --ports 80,443,8080
    ```
- **Scan a port range:**
    ```bash
    ./bin/portscanner --host example.com --ports 1-1024
    ```
- **Increase concurrency (faster):**
    ```bash
    ./bin/portscanner --host example.com --concurrency 500
    ```
- **Output as JSON:**
    ```bash
    ./bin/portscanner --host example.com --format json
    ```
- **Output as CSV:**
    ```bash
    ./bin/portscanner --host example.com --format csv > results.csv
    ```

### Configuration (Flags)
| Flag | Short | Default | Description |
| :--- | :--- | :--- | :--- |
| `--host` | | (Required) | Target host IP or domain name. |
| `--ports` | `-p` | `1-1024` | Ports to scan. Accepts single ports (`80`), lists (`80,443`), and ranges (`1-1000`). |
| `--protocol` | | `tcp` | Protocol to use (`tcp` or `udp`). |
| `--timeout` | `-t` | `1000` | Connection timeout in milliseconds. |
| `--concurrency` | `-c` | `100` | Number of concurrent worker threads. |
| `--format` | `-f` | `text` | Output format (`text`, `json`, `csv`). |
| `--help` | `-h` | | Display help message. |

## Architecture
The project follows a clean architecture with separate packages for:
- `cmd`: CLI definition and flag parsing (Cobra).
- `scanner`: Core scanning logic, worker pool, and banner grabbing.
- `model`: Data structures used across packages.
- `output`: Result formatting logic.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.

## License
MIT License. See [LICENSE](LICENSE) for details.
