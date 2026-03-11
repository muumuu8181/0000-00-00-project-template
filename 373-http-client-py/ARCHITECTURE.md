# Architecture

This document describes the internal design of the HTTP Client library.

## Overview

The library follows a layered architecture, wrapping the `aiohttp.ClientSession` with a middleware chain and a circuit breaker. It is designed to be composable and extensible.

## Components

### 1. `AsyncHttpClient` (Core)

The core `AsyncHttpClient` class manages the `aiohttp.ClientSession` lifecycle and orchestrates the request execution flow.

- **Lifecycle**: Can create its own session or wrap an existing one. Supports asynchronous context management (`__aenter__`, `__aexit__`).
- **Request Flow**:
  1. Merges request-specific configuration with defaults.
  2. Constructs a `RequestContext` object.
  3. Builds the middleware execution chain (onion model).
  4. Invokes the chain.

### 2. Middleware Chain

The middleware system uses an "onion" or "pipeline" pattern. Each middleware wraps the next handler in the chain.

- **Interface**: `Middleware(context: RequestContext, next: NextMiddleware) -> Awaitable[ClientResponse]`
- **Execution Order**:
  1. Outer middleware (e.g., `LoggingMiddleware`) starts.
  2. Calls `next(context)`.
  3. Inner middleware (e.g., `RetryMiddleware`) starts.
  4. Calls `next(context)`.
  5. Core Handler executes (performs the HTTP request).
  6. Response flows back up through `RetryMiddleware` (can retry on failure).
  7. Response flows back up through `LoggingMiddleware` (logs success/failure).

### 3. Circuit Breaker

The Circuit Breaker pattern is implemented to prevent cascading failures. It wraps the *core request execution* (inside the innermost handler of the middleware chain).

- **States**:
  - **CLOSED**: Requests allowed. Failures counted.
  - **OPEN**: Requests blocked immediately (`CircuitBreakerOpenError`). Transitions to HALF_OPEN after timeout.
  - **HALF_OPEN**: Limited number of test requests allowed. Success closes circuit; failure re-opens it.
- **Logic**:
  - `allow_request()` checks state before sending.
  - `record_success()` resets failure counts.
  - `record_failure()` increments failure counts and triggers state transitions.

### 4. Configuration

Configuration is managed via immutable `dataclasses`.

- `RequestConfig`: Per-request settings (timeout, retry config).
- `RetryConfig`: Retry parameters (max retries, backoff factor, status codes).
- `CircuitBreakerConfig`: Circuit breaker thresholds and timeouts.

## Data Flow Diagram

```mermaid
graph TD
    User[Client Request] --> Client[AsyncHttpClient]
    Client --> Middleware1[LoggingMiddleware]
    Middleware1 --> Middleware2[RetryMiddleware]
    Middleware2 --> CircuitBreaker{Circuit Breaker Check}
    CircuitBreaker -- Allowed --> Core[aiohttp.ClientSession]
    CircuitBreaker -- Blocked --> Error[Raise CircuitBreakerOpenError]
    Core -- Response --> Middleware2
    Core -- Exception --> Middleware2
    Middleware2 -- Success --> Middleware1
    Middleware2 -- Retry (Loop) --> CircuitBreaker
    Middleware1 --> User
```

## Error Handling

- **HttpClientError**: Base class for all library exceptions.
- **RequestError**: Wraps underlying `aiohttp.ClientError`.
- **TimeoutError**: Wraps `asyncio.TimeoutError`.
- **CircuitBreakerOpenError**: Raised when circuit is open.
- **MaxRetriesExceededError**: Raised when retry attempts are exhausted.

## Thread Safety

The library is designed for `asyncio` single-threaded concurrency. The `CircuitBreaker` state is managed synchronously within the event loop, ensuring atomic updates without explicit locks (as long as `await` points are carefully managed).
