# Architecture

This document describes the internal design and algorithms used in the 374-http-client-go library.

## Core Design

The library is built around the `http.Client` from the standard library, enhancing it with a middleware pattern implemented via `http.RoundTripper`.

### Request Lifecycle

1.  **Client.Do()**: The entry point.
2.  **Middleware Chain**: User-defined middlewares are executed first (e.g., Logging, Auth).
3.  **Circuit Breaker**: Checks if the request should be allowed based on recent failures.
4.  **Retry Logic**: Wraps the base transport to retry failed requests.
5.  **Base Transport**: Executes the actual HTTP request (via `http.DefaultTransport` or custom transport).

## Components

### 1. Circuit Breaker

The Circuit Breaker pattern prevents cascading failures by failing fast when a service is detected to be down.

**State Machine:**

-   **Closed**: Default state. Requests pass through.
    -   If failures >= `MaxFailures`, transition to **Open**.
-   **Open**: Requests fail immediately with `ErrCircuitBreakerOpen`.
    -   After `ResetTimeout` elapses, transition to **Half-Open** on the next request.
-   **Half-Open**: Allows a limited number of requests (probe) to verify service health.
    -   If success -> transition to **Closed**.
    -   If failure -> transition back to **Open** (reset timer).

**Thread Safety**: Uses `sync.Mutex` to protect state transitions.

### 2. Retry with Exponential Backoff

Retries are performed for:
-   Network errors (e.g., timeouts, connection refused).
-   Server errors (5xx).
-   Rate limits (429).

**Algorithm:**

Wait time for attempt `i` (1-based index):
`wait = min(MaxWait, BaseWait * 2^(i-1))`

**Jitter:**

To prevent Thundering Herd problem, "Full Jitter" is applied:
`sleep_duration = random(0, wait)`

### 3. Middleware

Middleware follows the Decorator pattern:
`type Middleware func(http.RoundTripper) http.RoundTripper`

Middlewares wrap the `http.RoundTripper` interface, allowing inspection and modification of requests and responses before and after they are sent.

### 4. Connection Reuse

The library leverages `net/http`'s built-in connection pooling by reusing the underlying `http.Transport`. The `Client` struct holds a reference to an `http.Client` which maintains the idle connection pool.
