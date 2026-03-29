# Markdown Server

A simple, powerful server to browse a directory of Markdown files as a website. Features live reload, syntax highlighting, and full-text search.

## Overview

Markdown Server solves the problem of viewing local Markdown documentation in a browser with a nice interface. It renders Markdown to HTML on-the-fly, updates the page when files change, and allows searching across all files.

## Installation

### Prerequisites

- Go 1.21 or higher

### Build from Source

```bash
git clone https://github.com/yourusername/markdown-server.git
cd 130-markdown-server-go
make build
```

The binary will be in `bin/markdown-server`.

## Usage

Start the server by pointing it to a directory of Markdown files.

```bash
./bin/markdown-server serve --dir /path/to/docs --port 8080
```

### Commands

- `serve`: Start the server.
  - `-d, --dir`: Directory to serve (default: current directory).
  - `-p, --port`: Port to listen on (default: 8080).
- `help`: Show help.

## Examples

Serve current directory on port 8080:
```bash
./bin/markdown-server serve
```

Serve `docs/` on port 3000:
```bash
./bin/markdown-server serve --dir ./docs --port 3000
```

## Configuration

Configuration is primarily done via command-line flags.

## Architecture

The server consists of:
- **Renderer**: Converts Markdown to HTML using `goldmark`.
- **Indexer**: Scans files for full-text search.
- **Watcher**: Monitors file system events for live reload.
- **Server**: HTTP server handling requests, SSE, and serving content.

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.
