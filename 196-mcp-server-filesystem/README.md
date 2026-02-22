# MCP Server Filesystem

An MCP (Model Context Protocol) server that exposes file system operations to LLMs and other clients. It allows reading, writing, listing, deleting, searching files, and managing permissions, with built-in security (allowed directories) and rate limiting.

## Overview

This server provides a secure way for AI agents to interact with the local file system. It restricts access to specific directories to prevent unauthorized system modifications and includes rate limiting to prevent abuse.

Key features:
- **Read/Write/Delete**: Basic file operations.
- **List/Search**: Directory listing and content-based search.
- **Watch**: Monitor directories for changes (logs to stderr).
- **Permissions**: Change file modes (chmod).
- **Security**: strict path validation against an allowlist.
- **Rate Limiting**: Token bucket algorithm to control request rate.

## Installation

### Prerequisites
- Node.js >= 18
- npm

### Setup
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd 196-mcp-server-filesystem
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the project:
   ```bash
   npm run build
   ```

## Usage

### Running the Server
You can run the server directly using Node.js or via an MCP client.

```bash
# Run directly (stdio mode)
node dist/index.js
```

### Configuration
Create a `.env` file based on `.env.example`:

```env
# Comma-separated list of allowed directories.
# Operations outside these directories will be blocked.
ALLOWED_DIRECTORIES=/path/to/data,/tmp/mcp
```

If `ALLOWED_DIRECTORIES` is not set, it defaults to the current working directory (`process.cwd()`).

### MCP Tools

The server exposes the following tools:

- `read_file`: Read file content.
  - Arguments: `path` (string)
- `write_file`: Write content to a file.
  - Arguments: `path` (string), `content` (string)
- `list_directory`: List files and directories with details.
  - Arguments: `path` (string)
- `delete_file`: Delete a file or directory.
  - Arguments: `path` (string)
- `search_files`: Search for text within files in a directory.
  - Arguments: `path` (string), `query` (string)
- `watch_directory`: Start watching a directory.
  - Arguments: `path` (string)
- `set_permissions`: Change file permissions.
  - Arguments: `path` (string), `mode` (string or number, e.g., "755" or 0o755)

### Example Usage (Client)

The server communicates via Stdio. An MCP client sends JSON-RPC requests to stdin and receives responses on stdout.

Example `call_tool` request:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "read_file",
    "arguments": {
      "path": "/path/to/data/file.txt"
    }
  }
}
```

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details on the internal design.

## License

MIT
