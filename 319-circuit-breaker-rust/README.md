# Circuit Breaker Rust

A robust, thread-safe implementation of the Circuit Breaker pattern in Rust, designed for asynchronous applications using `tokio`.

## Overview

This library provides a `CircuitBreaker` struct that wraps asynchronous function calls. It monitors failures and automatically "opens" the circuit when a failure threshold is reached, preventing further calls to a failing service. After a timeout, it transitions to a "half-open" state to test if the service has recovered.

## Features

- **Three States**: Closed, Open, Half-Open.
- **Configurable**: Set failure thresholds, success thresholds, and reset timeouts.
- **Thread-Safe**: Uses `Arc<Mutex<State>>` for safe concurrent access.
- **Async/Await**: Built for `tokio` and async ecosystems.
- **Zero-Cost Abstraction**: Minimal overhead on happy path.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
circuit_breaker_rust = { path = "." } # If using locally
# or via git
```

## Usage

```rust
use circuit_breaker_rust::{CircuitBreaker, Config, Error};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let config = Config {
        failure_threshold: 3,
        reset_timeout: Duration::from_secs(5),
        success_threshold: 1,
    };

    let cb = CircuitBreaker::new(config);

    // Wrap your async calls
    let result = cb.call(|| async {
        // Your async logic here (e.g., HTTP request)
        Ok::<_, ()>("success")
    }).await;

    match result {
        Ok(value) => println!("Success: {}", value),
        Err(Error::CircuitOpen) => println!("Circuit is open!"),
        Err(Error::Inner(e)) => println!("Operation failed: {:?}", e),
    }
}
```

## API

### `Config`

- `failure_threshold`: Number of failures before opening the circuit.
- `success_threshold`: Number of successes required in Half-Open state to close the circuit.
- `reset_timeout`: Duration to wait before transitioning from Open to Half-Open.

### `CircuitBreaker`

- `new(config: Config) -> Self`: Creates a new circuit breaker.
- `call<F, Fut, T, E>(&self, f: F) -> Result<T, Error<E>>`: Executes the given async function `f` with protection.
- `state(&self) -> State`: Returns the current state (Closed, Open, HalfOpen).

## License

MIT
