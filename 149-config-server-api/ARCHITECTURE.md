# Architecture

## 1. Overview
The Config Server is designed as a centralized configuration management system for microservices. It follows a RESTful API design with support for real-time updates via Server-Sent Events (SSE).

## 2. Component Diagram

```mermaid
graph TD
    Client[Microservice / Dashboard]
    API[FastAPI Server]
    DB[(SQLite Database)]
    Broadcaster[SSE Broadcaster]

    Client -->|HTTP GET/POST| API
    Client -->|SSE Connection| API
    API -->|CRUD| DB
    API -->|Publish| Broadcaster
    Broadcaster -->|Push Events| Client
```

### Components

#### 1. FastAPI Application (`src/main.py`)
- Entry point for the application.
- Handles lifespan events (database initialization).
- Configures routers and middleware.

#### 2. Routers (`src/routers/configs.py`)
- Defines API endpoints for configuration management.
- Validates requests using Pydantic schemas.
- Interactions with the database via CRUD operations.
- Triggers background tasks for broadcasting updates.

#### 3. Database Layer (`src/database.py`, `src/models.py`, `src/crud.py`)
- Uses SQLAlchemy with async driver (`aiosqlite`).
- Models:
    - `Service`: Represents a microservice.
    - `Environment`: Represents an environment (e.g., prod, dev).
    - `ConfigVersion`: Stores configuration data with versioning.
- Ensures data integrity and handles version increments.

#### 4. Broadcaster (`src/broadcaster.py`)
- Simple in-memory event bus.
- Manages active SSE connections per (service, environment).
- Broadcasts update and rollback events to connected clients.

## 3. Workflow

### Create/Update Config
1. Client sends POST request with new config data.
2. Server validates data (JSON/YAML check).
3. Server retrieves current version from DB.
4. Server creates new `ConfigVersion` with `version = current + 1`.
5. Server commits changes to DB.
6. Server pushes an "update" event to subscribers via SSE.

### Rollback
1. Client requests rollback to specific version `V`.
2. Server fetches config data for version `V`.
3. Server creates new `ConfigVersion` with `version = current + 1` containing data from `V`.
4. Server pushes a "rollback" event to subscribers via SSE.

### Real-time Updates (SSE)
1. Client connects to `/configs/{service}/{env}/events`.
2. Server registers connection in `Broadcaster`.
3. Server keeps connection open and streams events.
4. When config changes, `Broadcaster` pushes event to all connections for that service/env.

## 4. Design Decisions

### Why Async?
- To support efficient handling of long-lived SSE connections without blocking threads.
- Improved throughput for I/O-bound database operations.

### Why SQLite?
- Simplicity for deployment and development.
- `aiosqlite` provides necessary async support.
- Can be easily swapped for PostgreSQL/MySQL via SQLAlchemy URL.

### Versioning Strategy
- Simple integer increment per (Service, Environment).
- Ensures linear history and easy rollback.
