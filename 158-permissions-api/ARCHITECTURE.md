# Architecture

## Overview
The RBAC Service is a standalone REST API built with Node.js, Express, and SQLite.

## Components

### Database (SQLite)
- **users**: Stores user credentials.
- **roles**: Stores role definitions and hierarchy (`parent_role_id`).
- **permissions**: Stores resource-action pairs.
- **user_roles**: Maps users to roles.
- **role_permissions**: Maps roles to permissions.

### Core Logic (RBACService)
- **Role Management**: CRUD operations for roles.
- **Hierarchy Resolution**: Uses Recursive Common Table Expressions (CTE) in SQL to resolve role inheritance efficiently.
- **Caching**: In-memory `Map` stores the result of `checkAccess(userId, resource, action)`. The cache is invalidated on any write operation (role/permission assignment).

### API Layer
- **Express**: Handles HTTP requests.
- **Middleware**:
    - `authMiddleware`: Verifies JWT tokens.
    - `validationMiddleware`: Validates request bodies using `zod`.
    - `errorHandler`: Global error handling.

## Data Flow
1. **Request**: Client sends request (e.g., Check Access).
2. **Middleware**: Auth check -> Validation check.
3. **Controller/Service**:
    - Check Cache.
    - If miss, execute SQL CTE to find effective permissions (User Roles + Inherited Roles).
    - Update Cache.
4. **Response**: Return result.

## Design Decisions
- **SQLite**: Chosen for simplicity and ease of deployment (single file). `better-sqlite3` provides high performance synchronous API.
- **Recursive CTE**: Pushes the complexity of hierarchy traversal to the database, reducing application logic and network round-trips.
- **In-Memory Cache**: Simple and fast for read-heavy workloads. Global invalidation is used for simplicity and correctness (given low write frequency assumption).
- **Zod**: Ensures type safety and validation at the API boundary.
