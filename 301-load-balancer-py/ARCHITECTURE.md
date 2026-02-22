# Architecture

## Overview

The `301-load-balancer-py` is a reverse proxy and load balancer built with Python's `asyncio` and `aiohttp`. It distributes incoming HTTP requests to a pool of backend servers based on configured algorithms and health checks.

## Components

### 1. LoadBalancer (`src/balancer.py`)
- **Responsibility**: Manages the pool of `Backend` objects and selects the next backend for a request.
- **Health Checks**: Runs a background `asyncio` task (`_health_check_loop`) that periodically pings backends.
- **Algorithms**:
    - **Round Robin**: Cycles through the list of healthy backends.
    - **Least Connections**: Selects the healthy backend with the fewest active connections.

### 2. Backend (`src/backend.py`)
- **Responsibility**: Represents a backend server.
- **State**:
    - `url`: Base URL of the backend.
    - `is_healthy`: Boolean flag indicating health status.
    - `active_connections`: Counter for active requests (used by Least Connections algorithm).
- **Methods**:
    - `check_health()`: Performs an asynchronous HTTP GET request to the configured health check path.
    - `increment_connections()` / `decrement_connections()`: Updates the active connection count.

### 3. Proxy (`src/proxy.py`)
- **Responsibility**: Handles incoming HTTP requests and forwards them to the selected backend.
- **Implementation**: Uses `aiohttp.web.Application`.
- **Flow**:
    1. Receives request.
    2. Calls `balancer.get_next_backend()`.
    3. If no backend is available, returns 503.
    4. Filters hop-by-hop headers.
    5. Forwards request to backend (streaming body).
    6. Receives response from backend.
    7. Streams response back to client.

### 4. Configuration (`src/config.py`)
- **Responsibility**: Loads and validates configuration from a YAML file.
- **Format**: See `README.md` for structure.

## Data Flow

1. **Startup**:
   - `main.py` loads config.
   - `create_app` initializes `LoadBalancer`.
   - `start_balancer` signal starts the health check loop.

2. **Request Handling**:
   - Client -> Proxy (`handle_request`).
   - Proxy -> LoadBalancer (`get_next_backend`).
   - LoadBalancer returns best `Backend`.
   - Proxy increments connection count on `Backend`.
   - Proxy streams request to `Backend`.
   - `Backend` responds.
   - Proxy streams response to Client.
   - Proxy decrements connection count.

3. **Health Check**:
   - Every `health_check_interval` seconds:
   - `LoadBalancer` calls `check_health()` on all backends concurrently.
   - `Backend` updates `is_healthy` based on response status (200 OK = Healthy).

## Complexity

- **Round Robin Selection**: O(N) in worst case (filtering healthy backends), usually O(1) amortized if list is pre-filtered (current implementation filters on demand, so O(N) where N is number of backends).
- **Least Connections Selection**: O(N) to find minimum among healthy backends.
- **Health Check**: O(N) concurrent requests.

## Error Handling

- **No Healthy Backends**: Returns 503 Service Unavailable.
- **Backend Connection Error**: Returns 502 Bad Gateway.
- **Configuration Error**: Fails fast at startup.
