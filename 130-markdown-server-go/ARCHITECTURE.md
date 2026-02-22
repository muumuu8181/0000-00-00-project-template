# Architecture

## Components

```ascii
+-------------+      +-------------+      +-------------+
|   Watcher   | ---> |   Indexer   | <--- |   Search    |
+-------------+      +-------------+      +-------------+
       |                    ^                    ^
       | (Events)           | (Re-index)         | (Query)
       v                    |                    |
+-------------+      +-------------+      +-------------+
|     SSE     | <--- |    Server   | ---> |   Renderer  |
+-------------+      +-------------+      +-------------+
       ^                    ^
       | (Connect)          | (HTTP Req)
       |                    |
+-------------+      +-------------+
|   Browser   | <--- |   Client    |
+-------------+      +-------------+
```

## Processing Flow

1.  **Startup**:
    - `Server` initializes `Indexer`, `Watcher`, `Renderer`.
    - `Indexer` walks the directory and builds an in-memory inverted index.
    - `Watcher` starts monitoring the directory for changes.
    - `Server` starts listening on HTTP port.

2.  **Request Handling**:
    - Incoming HTTP GET request.
    - If path is a directory -> Serve directory listing or `index.md`.
    - If path is `.md` file -> Read file -> `Renderer.Render` -> Wrap in HTML template -> Response.
    - If path is `/search` -> `Indexer.Search` -> Render results -> Response.
    - If path is `/events` -> Establish SSE connection.

3.  **Live Reload**:
    - File change detected by `Watcher`.
    - `Watcher` emits event.
    - `Server` receives event -> triggers `Indexer` update -> calls `SSE.Broadcast("reload")`.
    - Browser receives "reload" event -> `location.reload()`.

## Design Decisions

- **In-Memory Index**: Chosen for simplicity and speed for small to medium documentation sites. No external database required. The index is rebuilt entirely on change, which is acceptable for moderate directory sizes.
- **Server-Sent Events (SSE)**: Chosen over WebSockets for simplicity of implementation for one-way server-to-client notification (reload). It's simpler to implement with standard HTTP handlers.
- **Goldmark**: High-performance, compliant Markdown parser for Go, widely used in the Go ecosystem.
- **FSNotify**: Cross-platform file system notifications library.
- **Strict Typing**: Go's strong typing is utilized throughout, with minimal use of `interface{}` except where necessary (e.g. `filepath.Walk` callbacks or `html/template` data).
- **Inverted Index**: A simple word-based inverted index allows for fast keyword lookup. Tokenization is basic (lowercase, split by non-alphanumeric).
