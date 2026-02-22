# Architecture

## Component Diagram

```ascii
+-----------------------+       +------------------------+
|    Client Application |       |     RetryConfig        |
+-----------------------+       |  (Immutable Config)    |
           |                    +------------------------+
           |
           v
+-----------------------+
|      Retry Logic      |
|  (Sync / Async Loop)  |
+-----------------------+
           |
           | Calls operation()
           v
+-----------------------+
|  Operation Execution  |----> Returns Ok(T) or Err(E)
+-----------------------+
           |
           | If Err(E) && attempts < max_retries
           v
+-----------------------+
|      Predicate        |----> If false, return Err(E)
+-----------------------+
           |
           | If true
           v
+-----------------------+
|   Backoff Strategy    |----> Calculate delay
+-----------------------+
           |
           v
+-----------------------+
|        Jitter         |----> Apply random jitter (if enabled)
+-----------------------+
           |
           v
+-----------------------+
|    Sleep (Wait)       |----> tokio::time::sleep / std::thread::sleep
+-----------------------+
           |
           v
     Loop back to Retry
```

## Processing Flow

1.  **Configuration**: The user configures the `RetryConfig` with max retries, backoff strategy, and jitter settings using `RetryConfigBuilder`.
2.  **Execution**: The user calls `retry` (async) or `retry_sync` (sync) with the config, the operation closure, and an optional error predicate.
3.  **Attempt Loop**:
    *   The operation is executed.
    *   If successful, the result is returned immediately.
    *   If failed:
        *   Check if `attempts` exceeds `max_retries`. If so, return the last error.
        *   Check the `predicate` with the error. If it returns false (do not retry), return the error.
        *   Calculate the delay using the `BackoffStrategy`.
        *   Apply `Jitter` if enabled.
        *   Sleep for the calculated duration.
        *   Increment attempt counter and repeat.

## Design Decisions

### 1. Separation of Sync and Async Logic
We provide two separate entry points: `retry` for async operations (using `tokio`) and `retry_sync` for blocking operations (using `std::thread`). This ensures that async runtimes are not blocked by synchronous sleeps, and synchronous applications don't need an async runtime.

### 2. Builder Pattern for Configuration
The `RetryConfig` struct has many optional parameters. The Builder pattern allows for a fluent and readable API to construct valid configurations, providing sensible defaults (e.g., constant backoff of 1s).

### 3. Immutable Configuration
`RetryConfig` is immutable once built. This ensures that the retry logic is side-effect-free regarding the configuration itself and can be shared across multiple retry invocations safely.

### 4. Custom Error Predicates
Instead of retrying on all errors, we allow the user to supply a predicate closure `Fn(&E) -> bool`. This is crucial for distinguishing between transient errors (e.g., network timeout) and permanent errors (e.g., bad request 400), where retrying would be futile.

### 5. Full Jitter
We implemented the "Full Jitter" strategy (random value between 0 and calculated delay) as recommended by AWS architecture guidelines. This is more effective at preventing thundering herd problems than "Equal Jitter" or no jitter.
