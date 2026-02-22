# Simple File Server (Go)

A lightweight, zero-dependency static file server implementation in Go. It supports directory listing, basic authentication, file uploads, CORS, and request logging.

## Overview

This project provides a single-binary static file server. It solves the problem of quickly sharing files or hosting a simple static site with optional security (Basic Auth) and upload capabilities. It is designed to be simple, robust, and easy to deploy.

## Installation

### Prerequisites

- Go 1.21 or higher

### Build from Source

```bash
git clone <repository_url>
cd 118-file-server-go
make build
```

This will produce a binary named `file-server`.

## Usage

```bash
./file-server [flags]
```

### Flags

| Flag | Shorthand | Description | Default |
|------|-----------|-------------|---------|
| `--port` | `-p` | Port to listen on | `8080` |
| `--dir` | `-d` | Directory to serve | `.` (current dir) |
| `--user` | `-u` | Username for Basic Auth | (none) |
| `--pass` | `-w` | Password for Basic Auth | (none) |
| `--help` | `-h` | Show help message | |

## Examples

### 1. Simple Static Server
Serve the current directory on port 8080:
```bash
./file-server
```

### 2. Custom Directory and Port
Serve `/var/www/html` on port 9090:
```bash
./file-server -d /var/www/html -p 9090
```

### 3. Secured Server with Uploads
Enable Basic Auth (required for all access, including uploads):
```bash
./file-server -u admin -w secret123
```

### 4. Uploading a File
To upload a file (e.g., `image.png`) to the server:

```bash
curl -u admin:secret123 -F "file=@image.png" http://localhost:8080/upload
```
*Note: Uploads are only allowed via `POST /upload`.*

## Configuration

Configuration is primarily done via CLI flags. Environment variables are not directly supported to keep the binary simple and explicit, but you can wrap the execution in a script if needed.

See `.env.example` for a reference of typical configuration values if you were to use an environment loader (though this project uses flags).

## Architecture

The server is built using the standard `net/http` library and `cobra` for CLI management.

- **CLI Layer**: Parses flags and initializes the server config.
- **Server Layer**: configuring the HTTP server.
- **Middleware**:
  - `Logging`: Logs request details (method, path, status, duration).
  - `CORS`: Handles Cross-Origin Resource Sharing headers.
  - `BasicAuth`: Enforces authentication if credentials are provided.
- **Handlers**:
  - `FileHandler`: Wraps `http.FileServer` for GET requests.
  - `UploadHandler`: Processes `POST /upload` requests, validates paths, and saves files.

For more details, see [ARCHITECTURE.md](ARCHITECTURE.md).
