# Architecture

This document describes the design and components of the `mcp-server-http` project.

## Components

The server consists of three main components:

1.  **MCP Server (`src/index.ts`)**: The entry point for the MCP protocol. It handles communication with the client (stdio), defines the `http_request` tool, and validates input parameters using Zod schemas.
2.  **HTTP Client (`src/http-client.ts`)**: A wrapper around `undici`'s `request` method. It handles the complexities of making HTTP requests, parsing responses (JSON/XML), and managing timeouts.
3.  **Utility Libraries**:
    -   `@modelcontextprotocol/sdk`: Provides the MCP server implementation and transport mechanisms.
    -   `undici`: A high-performance HTTP client for Node.js.
    -   `zod`: Schema validation for input parameters.
    -   `fast-xml-parser`: Parsing XML responses into JSON objects.

## Data Flow

1.  **Client Request**: The MCP client sends a `CallToolRequest` for the `http_request` tool with arguments (url, method, headers, body).
2.  **Validation**: The MCP server validates the arguments against the Zod schema defined in `src/index.ts`. If validation fails, an error is returned immediately.
3.  **HTTP Execution**: The validated arguments are passed to the `HttpClient`.
    -   If `body` is an object, it is stringified to JSON and `Content-Type: application/json` is added if not present.
    -   The request is sent using `undici`.
4.  **Response Handling**:
    -   The response body is read as text.
    -   Based on the `Content-Type` header, the body is parsed as JSON or XML.
    -   If parsing fails, the raw string is returned.
5.  **Result Construction**: The `HttpClient` returns a structured object containing `status`, `headers`, `body`, and `rawBody`.
6.  **Client Response**: The MCP server wraps this result in a `CallToolResult` and sends it back to the client via stdio.

## Design Decisions

-   **Undici**: Chosen for its performance and modern API compared to `node-fetch` or `axios`.
-   **Zod**: Used for robust runtime validation, ensuring type safety and clear error messages for invalid inputs.
-   **Stdio Transport**: The standard for local MCP servers, allowing easy integration with desktop apps like Claude.
-   **Separation of Concerns**: The HTTP logic is decoupled from the MCP server logic to facilitate easier testing and potential reuse.

## Future Improvements

-   Support for streaming responses for large payloads.
-   Support for more authentication methods (e.g., OAuth flow handling, though currently headers suffice for bearer tokens).
-   Proxy configuration support.
