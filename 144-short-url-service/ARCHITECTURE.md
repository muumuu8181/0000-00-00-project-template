# Architecture

## System Overview

The Short URL Service is a high-performance, feature-rich URL shortener built with Python and FastAPI. It leverages SQLAlchemy for persistent storage and Redis for caching and high-speed counting.

## Components

### 1. API Layer (FastAPI)
- Handles incoming HTTP requests.
- Validates input using Pydantic schemas.
- Manages routing for shortening, redirection, and analytics.

### 2. Service Layer (CRUD & Utils)
- **CRUD Operations**: Abstraction over database interactions.
- **URL Shortening Logic**: Generates unique slugs (random or custom).
- **QR Code Generation**: Uses `qrcode` and `Pillow` to generate PNG images.
- **Analytics**: Records click events (IP, User-Agent, Timestamp).

### 3. Data Layer (SQLAlchemy)
- **Database**: Stores `URLItem` (metadata) and `ClickEvent` (logs).
- **Models**:
    - `URLItem`: Stores the mapping between slug and target URL, plus expiry and password hash.
    - `ClickEvent`: Stores individual access logs for analytics.

### 4. Cache & Counter Layer (Redis)
- **Redirect Cache**: Frequently accessed URLs are cached in Redis to reduce DB load.
- **Counters**: Click counts can be incremented atomically in Redis for real-time stats.

## Data Flow

### 1. Shortening a URL
1. Client sends `POST /url` with `target_url` (and optional `custom_slug`, `password`, `expires_in`).
2. API validates input.
3. If `custom_slug` provided, check uniqueness. Else, generate random slug.
4. Save to Database.
5. Return short URL.

### 2. Redirection (`GET /{slug}`)
1. Client accesses short link.
2. App checks Redis cache.
    - **Hit**: Return 307 Redirect immediately.
    - **Miss**: Query Database.
        - If not found: Return 404.
        - If expired: Return 410 Gone.
        - If password protected: Redirect to password entry page (or return 401).
        - If valid: Cache in Redis (with TTL) and return 307.
3. **Async Task**: Record `ClickEvent` (Timestamp, IP, User-Agent, Country).

### 3. Analytics (`GET /stats/{slug}`)
1. Client requests stats.
2. App queries `ClickEvent` table (aggregated).
3. Returns JSON with total clicks, daily trends, and geo/device breakdown.

## Design Decisions

- **FastAPI**: Chosen for speed and automatic OpenAPI documentation.
- **SQLAlchemy 2.0**: Modern ORM with async support (though we may use sync for simplicity if SQLite is the target, async is preferred for high concurrency). *Implementation Note: We will use synchronous SQLAlchemy with standard thread pooling for simplicity in this demo, unless async drivers are required.* -> *Correction: We will use AsyncSQLAlchemy with `aiosqlite` or standard sync if easier for the provided stack. Given the prompt didn't specify async DB driver, we'll stick to standard sync or async if `aiosqlite` is available. Let's use Sync for simplicity and robustness with SQLite.*
- **Redis**: Essential for "counter" requirement and high-performance redirects.
- **User-Agents**: Parsing user agent strings on the server side to provide cleaner analytics.
