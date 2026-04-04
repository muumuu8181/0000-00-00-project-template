# Architecture

This document describes the architectural design of the File Server application.

## 1. Overview

The File Server is a lightweight Go application designed to serve static files with minimal dependencies (standard library + Cobra for CLI). It focuses on:
- Single binary deployment.
- Explicit configuration via CLI flags.
- Middleware-based request processing pipeline.
- Secure defaults (e.g., path traversal prevention).

## 2. Component Diagram

```ascii
+-------------------------------------------------------------+
|                        CLI Layer (Cobra)                    |
|  - Parse flags (--port, --dir, --user, --pass)              |
|  - Initialize Config                                        |
+--------------------------+----------------------------------+
                           |
                           v
+--------------------------+----------------------------------+
|                       Server Layer                          |
|  - Setup HTTP Server (http.Server)                          |
|  - Route Handling (http.ServeMux)                           |
+--------------------------+----------------------------------+
                           |
                           v
+--------------------------+----------------------------------+
|                    Middleware Pipeline                      |
|                                                             |
|   [Request] -> Logging -> CORS -> BasicAuth -> [Handler]    |
|                                                             |
+-----------+-------------------------------------+-----------+
            |                                     |
            v                                     v
+-----------+-----------+             +-----------+-----------+
|    File Handler       |             |   Upload Handler      |
| (http.FileServer)     |             | (POST /upload)        |
| - Directory Listing   |             | - Validate Size       |
| - Static Files        |             | - Sanitize Filename   |
|                       |             | - Check Path          |
+-----------------------+             | - Save File           |
                                      +-----------------------+
```

## 3. Request Flow

1.  **Incoming Request**: A client sends an HTTP request (e.g., `GET /index.html` or `POST /upload`).
2.  **Logging Middleware**: The request is intercepted, and start time is recorded. It wraps the `ResponseWriter` to capture the status code later.
3.  **CORS Middleware**: Adds `Access-Control-Allow-Origin: *` headers. Handles `OPTIONS` preflight requests by returning 200 immediately.
4.  **Basic Auth Middleware**: Checks if authentication is configured. If so, validates the `Authorization` header. Returns 401 if invalid.
5.  **Routing**:
    - If path is `/upload` and method is `POST`, routes to **Upload Handler**.
    - Otherwise, routes to **File Handler** (`http.FileServer`).
6.  **Handlers**:
    - **File Handler**: Serves file content or directory listing. returns 404 if not found.
    - **Upload Handler**:
        - Checks content length (max 100MB).
        - Parses multipart form.
        - Sanitizes filename (`filepath.Base`).
        - Validates target path is within the root directory (Path Traversal prevention).
        - Writes file to disk.
        - Returns 201 Created.
7.  **Response**: The response travels back up the middleware chain.
8.  **Logging**: The logging middleware records the status code and duration.

## 4. Design Decisions

### Dependency Minimization
We chose to rely heavily on the Go standard library (`net/http`) for the core server logic to keep the binary small and compilation fast. `Cobra` is used for a robust CLI experience, which is a standard pattern in Go tools.

### Security
- **Path Traversal**: Critical for a file server. We use `filepath.Base` on uploaded filenames and verify that the resolved path starts with the resolved root path using `filepath.Abs`.
- **Basic Auth**: Simple mechanism for access control. While not as robust as OAuth, it fits the "simple file server" use case perfectly.
- **Upload Limits**: Hard limit of 100MB on uploads to prevent DoS via disk exhaustion.

### Middleware Chain
Middleware is implemented as a chain of `func(http.Handler) http.Handler`. This allows clean separation of concerns (logging vs auth vs logic) and easy extensibility.

### Upload Strategy
Uploads are restricted to a specific endpoint (`/upload`) to avoid ambiguity between creating a file named "upload" and the action of uploading. It simplifies the routing logic.
