# Retry Logic Library

## 1. Overview

`retry_lib` is a robust and flexible Rust library designed to handle transient failures in both synchronous and asynchronous operations. It provides configurable retry logic with exponential backoff, jitter support, and custom error predicates.

This library aims to simplify the implementation of retry mechanisms in Rust applications, ensuring resiliency against temporary network glitches, rate limits, or other intermittent errors.

## 2. Installation

Add `retry_lib` to your `Cargo.toml`:

```toml
[dependencies]
retry_lib = { path = "." } # If using locally, otherwise use version
tokio = { version = "1.0", features = ["full"] } # Required for async
```

## 3. Usage

The library exposes a `RetryConfigBuilder` to create a `RetryConfig`, which is then passed to `retry` (async) or `retry_sync` (sync) functions along with your operation closure.

### Key Components

- **`RetryConfig`**: Holds the configuration for retries (max retries, backoff strategy, etc.).
- **`RetryConfigBuilder`**: A fluent builder to create `RetryConfig`.
- **`retry`**: Async retry function.
- **`retry_sync`**: Synchronous retry function.
- **`retry_all_errors` / `retry_sync_all_errors`**: Simplified versions that retry on any error.

## 4. Examples

### Asynchronous Example

```rust
use retry_lib::{RetryConfigBuilder, retry};
use std::time::Duration;

async fn fetch_data() -> Result<String, String> {
    // Simulate failure
    Err("Network Error".to_string())
}

#[tokio::main]
async fn main() {
    let config = RetryConfigBuilder::new()
        .max_retries(3)
        .exponential_backoff(Duration::from_millis(100), Some(Duration::from_secs(2)), 2)
        .jitter(true)
        .build();

    let result = retry(&config, || async {
        fetch_data().await
    }, |e| e == "Network Error").await;

    match result {
        Ok(data) => println!("Success: {}", data),
        Err(e) => println!("Failed: {}", e),
    }
}
```

### Synchronous Example

```rust
use retry_lib::{RetryConfigBuilder, retry_sync};
use std::time::Duration;

fn calculate() -> Result<i32, &'static str> {
    Err("Calculation Error")
}

fn main() {
    let config = RetryConfigBuilder::new()
        .max_retries(5)
        .constant_backoff(Duration::from_secs(1))
        .build();

    let result = retry_sync(&config, || {
        calculate()
    }, |_| true); // Retry on any error

    println!("{:?}", result);
}
```

## 5. Configuration

You can configure the retry behavior using `RetryConfigBuilder`:

| Method | Description | Default |
|--------|-------------|---------|
| `max_retries(u32)` | Maximum number of retry attempts. | 3 |
| `constant_backoff(Duration)` | Sets a constant delay between retries. | 1 second |
| `exponential_backoff(base, max, factor)` | Sets exponential backoff: `base * factor ^ attempts`. | - |
| `jitter(bool)` | Enables "Full Jitter" to randomize the delay. | `false` |

## 6. Architecture

The library is built around a clean separation of concerns:

- **Config**: Immutable configuration object created via a Builder.
- **Backoff**: Strategy pattern implementation for calculating delays.
- **Jitter**: Logic to randomize delays to prevent thundering herds.
- **Retry Logic**: Core loops (Sync and Async) that orchestrate the operation execution, error checking, and sleeping.

For more details, see [ARCHITECTURE.md](ARCHITECTURE.md).
