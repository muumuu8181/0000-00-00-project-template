# MCP Server HTTP

A Model Context Protocol (MCP) server that provides tools for making HTTP requests (GET, POST, PUT, DELETE, etc.) with support for headers, authentication, body payloads, and automatic JSON/XML response parsing.

## Overview

This server enables LLMs to interact with external APIs and websites. It acts as a bridge, allowing an MCP-compliant client (like Claude Desktop or an IDE extension) to execute HTTP requests safely and return structured data.

### Features
- **All standard HTTP methods**: GET, POST, PUT, DELETE, PATCH, HEAD.
- **Header support**: Custom headers for authentication (e.g., Bearer tokens) or content types.
- **Body payloads**: Send JSON or raw text bodies.
- **Response parsing**: Automatically parses JSON and XML responses into structured objects.
- **Error handling**: Clear error messages for network failures or non-2xx responses.
- **Security**: Runs locally, keeping your credentials within your environment.

## Installation

### Prerequisites
- Node.js >= 18
- npm

### Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd 198-mcp-server-http
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the server:
   ```bash
   npm run build
   ```

## Usage

### Running Manually
To start the server (uses Stdio transport):
```bash
node dist/index.js
```

### Integration with Claude Desktop
Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "http": {
      "command": "node",
      "args": [
        "/path/to/198-mcp-server-http/dist/index.js"
      ]
    }
  }
}
```

## Tools

### `http_request`

Makes an HTTP request.

**Parameters:**

- `url` (string, required): The URL to make the request to.
- `method` (string, required): The HTTP method (GET, POST, PUT, DELETE, PATCH, HEAD).
- `headers` (object, optional): Key-value pairs of headers.
- `body` (string or object, optional): The request body. If an object is provided, it is automatically stringified to JSON and `Content-Type: application/json` is added if missing.
- `timeout` (number, optional): Timeout in milliseconds (default: 10000).

**Returns:**
A JSON object containing:
- `status` (number): HTTP status code.
- `headers` (object): Response headers.
- `body` (any): Parsed response body (JSON object, XML object, or string).
- `rawBody` (string): The raw response text.

## Examples

### GET Request
```json
{
  "name": "http_request",
  "arguments": {
    "url": "https://jsonplaceholder.typicode.com/todos/1",
    "method": "GET"
  }
}
```

### POST JSON
```json
{
  "name": "http_request",
  "arguments": {
    "url": "https://api.example.com/data",
    "method": "POST",
    "headers": {
      "Authorization": "Bearer my-token"
    },
    "body": {
      "key": "value"
    }
  }
}
```

## Configuration

Environment variables can be set in a `.env` file (see `.env.example`), though this server primarily relies on runtime arguments passed by the client.

- `PORT`: Optional port if switching to HTTP transport (not currently enabled by default).
- `DEFAULT_TIMEOUT`: Default timeout for requests (default: 10000ms).

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design and implementation choices.

## Development

- **Build**: `make build`
- **Test**: `make test`
- **Lint**: `make lint`
- **Format**: `make format`

## License

MIT
