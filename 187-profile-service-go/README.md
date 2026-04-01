# User Profile Service (Go)

A structured user profile service with multi-tenant schema support, avatar uploads, and preferences management. Built with Go, Gin, sqlx, and SQLite.

## Overview

This service solves the problem of managing diverse user profile structures across different tenants (organizations). It allows tenants to define their own JSON Schema for user profiles, ensuring data validity while maintaining flexibility. It also handles file uploads for avatars and stores user preferences.

## Features
- **Multi-tenancy**: Support for multiple tenants with isolated profile schemas.
- **Dynamic Schema Validation**: Profiles are validated against the tenant's JSON Schema.
- **Avatar Uploads**: Handles multipart file uploads.
- **Structured Logging**: JSON logging using `slog`.
- **SQLite Storage**: Lightweight and portable database.

## Installation

### Prerequisites
- Go 1.21+
- Make

### Steps
1. Clone the repository.
2. Navigate to `187-profile-service-go`.
3. Run `make build` to compile the binary.

```bash
cd 187-profile-service-go
make build
```

## Usage

### Run the Service
```bash
make run
```
The server starts on port 8080 (default).

### Run Tests
```bash
make test
```

### Clean
```bash
make clean
```

## Configuration

Environment variables (defined in `.env` or passed directly):

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `:8080` |
| `DB_PATH` | SQLite database file path | `./profile.db` |
| `UPLOAD_DIR` | Directory for avatar uploads | `./uploads` |

## API Endpoints

### Tenants

#### Create Tenant
`POST /tenants`
Registers a new tenant with a profile schema.

**Request:**
```json
{
  "name": "Acme Corp",
  "schema": {
    "type": "object",
    "properties": {
      "role": { "type": "string" },
      "department": { "type": "string" }
    },
    "required": ["role"]
  }
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid-string",
  "name": "Acme Corp",
  "created_at": "..."
}
```

#### Get Tenant
`GET /tenants/:id`

### Profiles

#### Create Profile
`POST /profiles`
Content-Type: `multipart/form-data`

**Fields:**
- `tenant_id` (string): UUID of the tenant.
- `user_id` (string): External user ID.
- `handle` (string): Unique handle/username.
- `data` (string): JSON string matching tenant schema (e.g., `{"role": "admin"}`).
- `preferences` (string): JSON string for preferences (optional).
- `avatar` (file): Image file (optional).

**Response:** `201 Created`
```json
{
  "id": "uuid...",
  "handle": "john_doe",
  "avatar_url": "/uploads/...",
  "data": { ... }
}
```

#### Get Profile
`GET /profiles/:id`

#### Update Profile
`PUT /profiles/:id`
Content-Type: `multipart/form-data`

**Fields:** (All optional)
- `data` (string): JSON string to update profile data.
- `preferences` (string): JSON string to update preferences.
- `avatar` (file): New avatar image.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.
