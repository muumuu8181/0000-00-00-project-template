# SQLite MCP Server

An MCP (Model Context Protocol) server for executing SQLite database operations safely and effectively. This server enables Large Language Models (LLMs) and other MCP clients to interact with SQLite databases directly.

## Overview

This project provides a robust interface to SQLite, allowing you to:
- Execute `SELECT` queries (read-only).
- Execute `INSERT`, `UPDATE`, `DELETE` queries.
- List tables.
- Inspect table schemas.

It is built with TypeScript, `@modelcontextprotocol/sdk`, `better-sqlite3`, and `zod` for strict validation.

## Installation

### Prerequisites
- Node.js (v20 or higher)
- npm

### Setup
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd 197-mcp-server-sqlite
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

You can run the server directly or configure it within an MCP client (like Claude Desktop).

#### Direct Execution (Stdio)
```bash
# Using an existing database
export SQLITE_DB_PATH=./my-database.db
npm start
```

#### MCP Client Configuration (Example for Claude Desktop)
Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "sqlite": {
      "command": "node",
      "args": ["/path/to/197-mcp-server-sqlite/dist/src/index.js"],
      "env": {
        "SQLITE_DB_PATH": "/path/to/my-database.db"
      }
    }
  }
}
```

### Available Tools

#### `read_query`
Executes a SELECT query.
- **Arguments**:
  - `query` (string): The SQL query.
  - `params` (array, optional): Parameters for the query.
- **Example**:
  ```json
  {
    "name": "read_query",
    "arguments": {
      "query": "SELECT * FROM users WHERE id = ?",
      "params": [1]
    }
  }
  ```

#### `write_query`
Executes an INSERT, UPDATE, or DELETE query.
- **Arguments**:
  - `query` (string): The SQL query.
  - `params` (array, optional): Parameters.
- **Example**:
  ```json
  {
    "name": "write_query",
    "arguments": {
      "query": "INSERT INTO users (name) VALUES (?)",
      "params": ["Alice"]
    }
  }
  ```

#### `list_tables`
Lists all user tables in the database.
- **Example**:
  ```json
  {
    "name": "list_tables",
    "arguments": {}
  }
  ```

#### `describe_table`
Gets the schema for a specific table.
- **Arguments**:
  - `table_name` (string): The name of the table.
- **Example**:
  ```json
  {
    "name": "describe_table",
    "arguments": {
      "table_name": "users"
    }
  }
  ```

## Configuration

The server is configured via environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `SQLITE_DB_PATH` | Path to the SQLite database file. Use `:memory:` for in-memory DB. | `:memory:` |

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details on components and design.

- **Server**: Handles MCP protocol using `@modelcontextprotocol/sdk`.
- **Database**: `better-sqlite3` wrapper for safe sync I/O.
- **Tools**: Zod-validated tool handlers.
