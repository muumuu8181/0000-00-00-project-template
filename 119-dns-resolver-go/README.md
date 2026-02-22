# Batch DNS Resolver

A high-performance CLI tool for resolving DNS records in batch mode. Supports A, AAAA, MX, TXT, CNAME, and NS records. Built with Go, Cobra, and concurrency.

## 1. Overview

This tool reads a list of domain names from a file (or stdin), resolves them concurrently against the system's DNS servers, and outputs the results in either JSON or Table format. It is designed for:

*   Bulk DNS checking (e.g., verifying domain migrations).
*   Asset discovery and reconnaissance.
*   Debugging DNS configuration issues across many domains.

## 2. Installation

### Prerequisites

*   Go 1.21 or later.

### Install from Source

```bash
git clone https://github.com/example/119-dns-resolver-go.git
cd 119-dns-resolver-go
make build
```

The binary will be created as `dns-resolver`.

## 3. Usage

Run the tool using the `dns-resolver` command.

```bash
./dns-resolver [flags]
```

### Flags

| Flag | Short | Description | Default |
| :--- | :--- | :--- | :--- |
| `--input` | `-i` | Input file path containing domains (one per line). | `stdin` |
| `--concurrency` | `-c` | Number of concurrent workers. | `10` |
| `--output` | `-o` | Output format (`json`, `table`). | `table` |
| `--types` | `-t` | Comma-separated record types to query. | `A,AAAA,MX,TXT,CNAME,NS` |
| `--help` | `-h` | Help for the command. | |

## 4. Examples

### Resolve Domains from File

Create a file `domains.txt`:
```text
google.com
github.com
example.com
```

Run the resolver:
```bash
./dns-resolver --input domains.txt
```

### Concurrent Resolution with Custom Types

Resolve only MX and TXT records with 50 concurrent workers:
```bash
./dns-resolver --input domains.txt --concurrency 50 --types MX,TXT
```

### JSON Output

Output results as a JSON array for further processing:
```bash
./dns-resolver --input domains.txt --output json > results.json
```

### Response Example (JSON)

```json
[
  {
    "domain": "google.com",
    "records": {
      "A": ["142.250.190.46"],
      "AAAA": ["2607:f8b0:4001:c0e::2e"],
      "MX": ["smtp.google.com."]
    },
    "errors": {},
    "status": "success"
  }
]
```

## 5. Configuration

Configuration can also be set via environment variables (see `.env.example`). These values serve as defaults if flags are not provided.

*   `CONCURRENCY`: Set default concurrency level (e.g., `20`).
*   `OUTPUT_FORMAT`: Set default output format (`json` or `table`).
*   `RECORD_TYPES`: Set default record types (comma-separated, e.g., `A,CNAME`).

## 6. Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design, component interaction, and concurrency model.

## License

MIT License. See [LICENSE](LICENSE) for details.
