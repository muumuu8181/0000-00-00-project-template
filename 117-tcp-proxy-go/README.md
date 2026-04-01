# Simple TCP Proxy in Go

A lightweight, configurable TCP proxy tool designed for protocol debugging and testing. It intercepts TCP connections, logs traffic in Hex and ASCII format, and provides chaos engineering features like connection delays and random drops.

## Overview
This tool allows you to:
- Inspect raw TCP traffic between a client and a server.
- Terminate TLS connections for debugging encrypted traffic locally.
- Simulate poor network conditions by injecting delays.
- Test application resilience by randomly dropping connections.

## Installation

### Prerequisites
- Go 1.24 or later

### Build from Source
```bash
git clone <repository_url>
cd 117-tcp-proxy-go
make build
```
This will produce a binary at `bin/tcp-proxy`.

## Usage

Run the proxy by specifying at least a remote address to forward to.

```bash
./bin/tcp-proxy --remote-addr <target_host>:<port> [flags]
```

### Options

| Flag | Shorthand | Description | Default |
| :--- | :---: | :--- | :--- |
| `--remote-addr` | `-r` | Remote address to forward to (Required) | |
| `--local-addr` | `-l` | Local address to listen on | `:8080` |
| `--tls-cert` | | Path to TLS certificate file (enables TLS termination) | |
| `--tls-key` | | Path to TLS key file (enables TLS termination) | |
| `--delay` | `-d` | Delay to inject before connecting (e.g., `100ms`) | `0` |
| `--drop-rate` | | Probability (0.0-1.0) of dropping a connection | `0.0` |

## Examples

### Basic HTTP Proxy
Forward local port 8080 to `example.com:80`:
```bash
./bin/tcp-proxy -l :8080 -r example.com:80
```
Then, verify with curl:
```bash
curl -v http://localhost:8080
```
You will see the HTTP request and response logged in Hex/ASCII:
```
2026/02/22 05:03:04 [Client->Server] 85 bytes
00000000  47 45 54 20 2f 20 48 54  54 50 2f 31 2e 31 0d 0a  |GET / HTTP/1.1..|
00000010  75 73 65 72 2d 61 67 65  6e 74 3a 20 63 75 72 6c  |user-agent: curl|
00000020  2f 38 2e 35 2e 30 0d 0a  61 63 63 65 70 74 3a 20  |/8.5.0..accept: |
00000030  2a 2f 2a 0d 0a 68 6f 73  74 3a 20 6c 6f 63 61 6c  |*/*..host: local|
00000040  68 6f 73 74 3a 38 30 38  30 0d 0a 0d 0a           |host:8080....|
```

### TLS Termination
Listen with TLS on port 8443 and forward to a local plaintext service on 3000:
```bash
./bin/tcp-proxy -l :8443 -r localhost:3000 --tls-cert cert.pem --tls-key key.pem
```

### Chaos Engineering: Network Lag
Introduce a 500ms delay for every connection:
```bash
./bin/tcp-proxy -l :8080 -r example.com:80 --delay 500ms
```

### Chaos Engineering: Flaky Connection
Randomly drop 20% of incoming connections:
```bash
./bin/tcp-proxy -l :8080 -r example.com:80 --drop-rate 0.2
```

## Configuration
Configuration is primarily done via command-line flags. However, environment variables can be set using a `.env` file (see `.env.example`) or exported in the shell, though flags take precedence.

See `.env.example` for a template.

## Architecture

The proxy uses a concurrent design pattern:
1.  **Listener**: Accepts incoming TCP connections.
2.  **Handler**: Spawns a goroutine for each connection.
3.  **Chaos**: Checks for configured delays or drops.
4.  **Pipe**: Creates two goroutines per connection to copy data bidirectionally (Client->Server and Server->Client).
5.  **Logger**: Intercepts read buffers and prints Hex/ASCII dumps to stdout.

For more details, see [ARCHITECTURE.md](ARCHITECTURE.md).
