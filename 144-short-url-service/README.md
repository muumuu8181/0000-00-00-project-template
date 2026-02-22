# Short URL Service

A fast, scalable URL shortener service built with Python, FastAPI, and Redis. Features include click tracking, geo analytics, QR code generation, custom slugs, expiry dates, and password protection.

## Overview

This service allows users to shorten long URLs into custom or randomly generated slugs. It provides a RESTful API for:
- Creating short links.
- Redirecting users (with optional password protection).
- Tracking analytics (clicks, user agents, rough geo-location via IP).
- Generating QR codes for any short link.

## Installation

### Prerequisites
- Python 3.9+
- Redis (optional for development, mocked in tests, but recommended for production)

### Setup

1. Clone the repository and navigate to the directory:
   ```bash
   cd 144-short-url-service
   ```

2. Install dependencies using the Makefile:
   ```bash
   make install
   ```

3. Configure environment variables (optional, defaults provided in `.env.example`):
   ```bash
   cp .env.example .env
   # Edit .env as needed
   ```

## Usage

### Running the Server

Start the development server:
```bash
make run
```
The API will be available at `http://localhost:8000`.
Documentation (Swagger UI) is available at `http://localhost:8000/docs`.

### Running Tests

Run the full test suite with coverage:
```bash
make test
```

## API Examples

### 1. Shorten a URL (Simple)

**Request:**
```bash
curl -X POST "http://localhost:8000/url" \
     -H "Content-Type: application/json" \
     -d '{"target_url": "https://www.google.com"}'
```

**Response:**
```json
{
  "slug": "abc12345",
  "short_url": "http://localhost:8000/abc12345",
  "target_url": "https://www.google.com",
  "is_active": true,
  "clicks": 0
}
```

### 2. Shorten with Custom Slug & Expiry

**Request:**
```bash
curl -X POST "http://localhost:8000/url" \
     -H "Content-Type: application/json" \
     -d '{
       "target_url": "https://example.com",
       "custom_slug": "my-custom-link",
       "expires_in_days": 7,
       "password": "secret-password"
     }'
```

### 3. Get QR Code

**Request:**
```bash
curl "http://localhost:8000/my-custom-link/qr" --output qr.png
```

### 4. Get Analytics

**Request:**
```bash
curl "http://localhost:8000/my-custom-link/stats"
```

**Response:**
```json
{
  "slug": "my-custom-link",
  "total_clicks": 42,
  "daily_clicks": [{"date": "2023-10-27", "count": 10}, ...],
  "top_countries": [{"country": "US", "count": 20}, ...]
}
```

## Configuration

Environment variables can be set in a `.env` file:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | Database connection string | `sqlite:///./shortener.db` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379/0` |
| `API_DOMAIN` | Base domain for short URLs | `http://localhost:8000` |
| `SECRET_KEY` | Secret key for hashing/signing | `change_this...` |

## Architecture

The system uses a layered architecture:
- **FastAPI**: Handles request routing and validation.
- **Service Layer**: Manages business logic (shortening, redirection, stats).
- **SQLAlchemy**: Persists URL metadata and click logs.
- **Redis**: Caches redirects for high performance and acts as a counter for real-time stats.
- **QR Code**: Generates QR codes on-the-fly using `qrcode` and `Pillow`.
