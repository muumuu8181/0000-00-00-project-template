# Permissions API

An RBAC (Role-Based Access Control) permissions service implemented in TypeScript, Express, and SQLite.

## Overview
This service provides:
- Role management (Create, list)
- Permission management (Create, list)
- User-Role assignments
- Role-Permission assignments
- Hierarchical Roles (Roles can inherit permissions from other roles)
- Access Checking (`checkAccess` endpoint) with caching
- JWT Authentication

## Installation

1. Clone the repository.
2. Navigate to `158-permissions-api`.
3. Install dependencies:
   ```bash
   make install
   # or
   npm install
   ```
4. Setup environment:
   ```bash
   cp .env.example .env
   ```

## Usage

### Running the server
```bash
make dev
# or
npm run dev
```

### Running tests
```bash
make test
# or
npm test
```

## API Documentation

All endpoints (except login and user creation) require a Bearer Token.

### Auth
- `POST /api/auth/login`: `{ username, password }` -> `{ token }`

### Users
- `POST /api/rbac/users`: `{ username, password }` -> User object (Public for testing)
- `POST /api/rbac/users/:userId/roles`: `{ roleId }` -> Assign role

### Roles
- `POST /api/rbac/roles`: `{ name, description, parentRoleId? }`
- `GET /api/rbac/roles`
- `POST /api/rbac/roles/:roleId/permissions`: `{ permissionId }`

### Permissions
- `POST /api/rbac/permissions`: `{ resource, action, description? }`
- `GET /api/rbac/permissions`

### Access Control
- `GET /api/rbac/check-access?userId=...&resource=...&action=...` -> `{ allowed: boolean }`

## Examples

1. **Create User**
   ```bash
   curl -X POST http://localhost:3000/api/rbac/users -H "Content-Type: application/json" -d '{"username":"alice","password":"pwd"}'
   ```

2. **Login**
   ```bash
   curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"username":"alice","password":"pwd"}'
   # Returns {"token": "..."}
   ```

3. **Check Access**
   ```bash
   curl -H "Authorization: Bearer <TOKEN>" "http://localhost:3000/api/rbac/check-access?userId=<ID>&resource=article&action=read"
   ```

## Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md).

## Configuration
- `PORT`: Server port (default 3000)
- `JWT_SECRET`: Secret for signing tokens
- `DB_PATH`: Path to SQLite database file
