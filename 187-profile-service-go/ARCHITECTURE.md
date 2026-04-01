# Architecture

## Overview

The Profile Service follows a standard layered architecture to separate concerns and ensure maintainability.

### Components

1.  **API Layer (`src/api`)**
    *   **Handlers**: Implement REST endpoints using Gin. Responsible for request parsing and validation.
    *   **Router**: Configures routes and middleware (logging, recovery).
    *   **Middleware**: Adds cross-cutting concerns like logging.

2.  **Service Layer (`src/service`)**
    *   **TenantService**: Manages tenant creation and schema retrieval. Validates schemas using `jsonschema`.
    *   **ProfileService**: Orchestrates profile creation and updates. Validates profile data against the tenant's schema before persistence.
    *   **FileService**: Handles file uploads (avatars) to local storage.

3.  **Domain Layer (`src/domain`)**
    *   **Models**: Pure Go structs representing `Tenant` and `Profile`.
    *   **Schema**: Defines the data structure.

4.  **Infrastructure Layer (`src/infrastructure`)**
    *   **Database**: SQLite via `sqlx`. Handles connection and migration.
    *   **Repository (`src/repository`)**: Abstract database access. Implements CRUD operations using SQL.

### Data Flow

1.  **Client Request**: Sends HTTP request (JSON or Multipart).
2.  **Handler**: Validates input format (binding). Calls Service.
3.  **Service**:
    *   Retrieves dependencies (e.g., Tenant schema).
    *   Validates business logic (Schema validation).
    *   Calls FileService for uploads.
    *   Calls Repository for persistence.
4.  **Repository**: Executes SQL queries.
5.  **Database**: Stores data in SQLite.

### Design Decisions

*   **SQLite**: Chosen for simplicity and portability in this demo/microservice context. Can be easily swapped for PostgreSQL using `sqlx`.
*   **JSON Schema**: Allows flexibility. Each tenant can enforce different profile structures without changing the database schema.
*   **Multipart/Form-Data**: Necessary for handling file uploads alongside structured data in a single request.
*   **Slog**: Uses Go's standard structured logger for performance and consistency.
