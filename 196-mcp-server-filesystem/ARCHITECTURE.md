# Architecture

This document describes the design and components of the MCP Filesystem Server.

## Components

The system is modularized into several key components:

### 1. **Server (src/index.ts)**
   - Entry point for the application.
   - Initializes the MCP server using `@modelcontextprotocol/sdk`.
   - Connects to the Stdio transport.
   - Registers tools and middleware logic (like rate limiting checks).
   - Handles startup and shutdown.

### 2. **FileSystemManager (src/lib/filesystem.ts)**
   - Encapsulates all file system operations (`fs-extra`, `glob`).
   - Ensures safe execution by validating paths using `PathValidator`.
   - Provides methods: `readFile`, `writeFile`, `listDirectory`, `deleteFile`, `searchFiles`, `setPermissions`.
   - **Reasoning**: Decouples business logic from the transport/server layer, making it testable.

### 3. **PathValidator (src/lib/path-validator.ts)**
   - Security component.
   - Restricts file access to a configured list of allowed directories (`ALLOWED_DIRECTORIES`).
   - Prevents directory traversal attacks (`../`).
   - **Reasoning**: Essential for security when exposing FS operations to an external agent.

### 4. **RateLimiter (src/lib/rate-limiter.ts)**
   - Implements a Token Bucket algorithm.
   - Limits the frequency of operations to prevent abuse or accidental DOS.
   - **Reasoning**: Protects system resources.

### 5. **FileWatcher (src/lib/watcher.ts)**
   - Wraps `chokidar` library.
   - Monitors directories for changes.
   - Currently logs changes to stderr (as MCP notifications support varies).
   - **Reasoning**: Allows agents to react to external file system events.

## Request Flow

1. **Client Request**: An MCP client sends a `tools/call` request via Stdio.
2. **Transport**: `StdioServerTransport` receives and parses the JSON-RPC message.
3. **McpServer**: Dispatches the request to the registered tool handler.
4. **Rate Limit Check**: The handler calls `rateLimiter.check()`. If fail, throws error.
5. **Path Validation**: The handler calls `FileSystemManager` which calls `PathValidator.validate(path)`. If invalid, throws error.
6. **Execution**: `FileSystemManager` performs the operation using `fs-extra`.
7. **Response**: The result is wrapped in an MCP tool result object and sent back via stdout.

## Design Decisions

- **TypeScript**: Used for type safety and better developer experience.
- **Node.js**: Chosen for its robust file system APIs and widespread support.
- **Security First**: `PathValidator` is a core dependency of `FileSystemManager`, ensuring no operation bypasses security checks.
- **Async/Await**: All I/O is asynchronous to keep the event loop unblocked.
- **Stdio Transport**: Standard for MCP servers, allowing easy integration with CLI tools and local agents.
