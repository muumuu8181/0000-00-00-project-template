# Architecture

## Overview

The Feature Flags API is designed for simplicity, scalability, and ease of integration. It uses Python (FastAPI), SQLAlchemy (ORM), and Redis (Caching) to deliver fast feature evaluations.

## Components

### 1. API (FastAPI)
The API layer handles HTTP requests and responses. It exposes endpoints for:
- Creating flags.
- Retrieving flags.
- Evaluating flags.

### 2. Database (SQLAlchemy)
The database stores flag configurations, including:
- **Feature Flags**: Name, description, default state, rollout percentage.
- **Targeting Rules**: Attributes, operators, values (e.g., `country=US`).
- **User Overrides**: User IDs with specific enable/disable states.

### 3. Cache (Redis)
Redis is used to cache flag evaluation results and reduce database load.
- Flag configurations are cached in Redis for quick access.
- Cache invalidation occurs on flag updates.

### 4. Service Layer (`services.py`)
Encapsulates business logic:
- **Flag Evaluation**: Checks user overrides -> targeting rules -> rollout percentage.
- **Hashing**: Uses MD5 hashing of `flag_name:user_id` for deterministic percentage rollouts.

## Flow

1.  **Client Request**: Sends a request to `/flags/{name}/evaluate` with user context (ID, attributes).
2.  **API Layer**: Validates input using Pydantic schemas.
3.  **Service Layer**:
    - **Check Cache**: Looks up flag config in Redis.
    - **Fetch DB**: If cache miss, fetches from DB and populates cache.
    - **Evaluate Rules**:
        1.  Check for direct user override.
        2.  Check targeting rules (attribute matching).
        3.  Check percentage rollout (hash-based).
4.  **Response**: Returns `{ flag_name, is_enabled, reason }`.

## Design Decisions

- **Consistent Hashing**: Ensures a user always falls into the same rollout bucket for a given flag, providing a consistent experience.
- **Caching Strategy**: Caching the flag configuration (read-heavy) rather than evaluation results (write-heavy/dynamic) optimizes for performance while keeping logic centralized.
- **Targeting Rules**: Flexible JSON-based values allow for complex rule definitions (e.g., lists of countries).
