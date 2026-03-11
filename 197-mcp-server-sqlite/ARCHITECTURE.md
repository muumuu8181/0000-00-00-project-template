# Architecture

## Overview

This project implements an MCP (Model Context Protocol) server for SQLite. It allows LLMs and other clients to interact with SQLite databases safely and structuredly.

## Components

### 1. Server (`src/server.ts`)
- Initializes the MCP server using `@modelcontextprotocol/sdk`.
- Registers tools and handles incoming requests.
- Maps tool calls to specific handlers.

### 2. Database Wrapper (`src/db.ts`)
- Wraps `better-sqlite3` to provide a simplified and safe API.
- Separates Read (`read`) and Write (`write`) operations.
- Enforces query type checks (e.g., ensuring a `read` operation is a SELECT).
- Handles connection management (WAL mode enabled).

### 3. Tool Handlers (`src/tools.ts`)
- Defines Zod schemas for input validation.
- Implements the logic for each tool:
  - `read_query`: Execute SELECT queries.
  - `write_query`: Execute INSERT/UPDATE/DELETE queries.
  - `list_tables`: List all user tables.
  - `describe_table`: Get schema information for a table.

### 4. Entry Point (`src/index.ts`)
- Reads configuration from environment variables.
- Starts the server and handles graceful shutdown.

## Data Flow

1. **Request**: The client sends a tool execution request (e.g., `call_tool` with `read_query`).
2. **Validation**: The MCP SDK validates the request against the registered JSON Schema. Zod schemas are used for defining these.
3. **Execution**: The server dispatches the request to the appropriate handler in `src/tools.ts`.
4. **Database Operation**: The handler calls `src/db.ts` methods (`read`, `write`, etc.).
5. **SQLite**: `better-sqlite3` executes the SQL against the database file.
6. **Response**: The result is returned to the client as a JSON structure.

## Design Decisions

- **Sync I/O**: We use `better-sqlite3` which is synchronous. This is efficient for SQLite as it avoids event loop overhead for fast in-process operations.
- **Strict Validation**: Zod is used for runtime validation of inputs to prevent invalid data from reaching the database logic.
- **Security**:
  - Read/Write separation prevents accidental writes in read-only contexts (though `read_query` could technically run valid SQL that writes if not strictly parsed, `better-sqlite3`'s `stmt.reader` check helps).
  - Table name validation in `describe_table` prevents injection.
