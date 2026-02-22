# Feature Flags API

A robust feature flag service with percentage rollouts, user targeting, and Redis caching.

## Overview

This service allows you to manage feature flags dynamically without redeploying your application. Key features include:

- **Create Flags**: Define feature flags with descriptions and default states.
- **Percentage Rollouts**: gradually roll out features to a subset of users (0-100%).
- **User Targeting**: Enable features based on user attributes (e.g., `country=US`).
- **Overrides**: Force enable/disable flags for specific user IDs.
- **Caching**: High-performance evaluation using Redis caching to minimize DB load.

## Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository_url>
    cd 145-feature-flags-api
    ```

2.  **Install dependencies**:
    ```bash
    make install
    ```

## Usage

### Start the Server

```bash
make run
```
The API will be available at `http://localhost:8000`.

### Run Tests

```bash
make test
```

### Run Linting

```bash
make lint
```

## API Endpoints

### 1. Create a Flag
**POST** `/flags/`

Request Body:
```json
{
  "name": "beta_feature",
  "description": "New beta feature",
  "is_enabled": true,
  "rollout_percentage": 50,
  "targeting_rules": [
    {"attribute": "country", "operator": "eq", "value": "US"}
  ],
  "user_overrides": [
    {"user_id": "admin_user", "value": true}
  ]
}
```

### 2. Get a Flag
**GET** `/flags/{name}`

Response:
```json
{
  "name": "beta_feature",
  "id": 1,
  "is_enabled": true,
  ...
}
```

### 3. Evaluate a Flag
**POST** `/flags/{name}/evaluate`

Request Body:
```json
{
  "user_id": "user_123",
  "attributes": {
    "country": "US",
    "plan": "premium"
  }
}
```

Response:
```json
{
  "flag_name": "beta_feature",
  "is_enabled": true,
  "reason": "Matched rule: country"
}
```

## Configuration

Configuration is managed via environment variables (see `.env.example`).

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy database URL | `sqlite:///./flags.db` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379/0` |
| `LOG_LEVEL` | Logging level | `INFO` |

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed design documentation.
