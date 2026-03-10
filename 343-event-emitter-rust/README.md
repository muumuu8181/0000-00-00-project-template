# Event Emitter (Rust)

A thread-safe, async-aware Event Emitter library for Rust, supporting typed events, wildcard pattern matching, and one-time handlers.

## Features

- **Typed Events:** Generic over the event payload type `T`.
- **Async Support:** Handlers are async and executed concurrently via `tokio::spawn`.
- **Wildcard Patterns:** Supports `*` (single segment) and `#` (recursive) wildcards (MQTT-style).
- **Thread Safety:** Designed for use in multi-threaded environments using `Arc` and `RwLock`.
- **Once Handlers:** Support for handlers that automatically unsubscribe after the first execution.

## Installation

Add this to your `Cargo.toml`:

```toml
[dependencies]
event_emitter_rust = { path = "." } # Or git/crates.io
tokio = { version = "1.0", features = ["full"] }
```

## Usage

```rust
use event_emitter_rust::{EventEmitter, Handler};
use std::sync::Arc;

#[tokio::main]
async fn main() {
    let emitter = EventEmitter::<String>::new();

    // Subscribe to a specific topic
    emitter.subscribe("user.created", Arc::new(|payload| Box::pin(async move {
        println!("User created: {}", payload);
    }))).await;

    // Subscribe using wildcard
    emitter.subscribe("user.*", Arc::new(|payload| Box::pin(async move {
        println!("User event: {}", payload);
    }))).await;

    // Emit an event
    emitter.emit("user.created", "Alice".to_string()).await;

    // Output:
    // User created: Alice
    // User event: Alice
}
```

## API

### `EventEmitter::new() -> Self`
Creates a new `EventEmitter`.

### `subscribe(pattern: &str, handler: Handler<T>) -> Uuid`
Subscribes a handler to a topic pattern. Returns a subscription ID.

### `once(pattern: &str, handler: Handler<T>) -> Uuid`
Subscribes a handler that will run exactly once.

### `unsubscribe(id: Uuid)`
Removes a subscription by its ID.

### `emit(event_name: &str, payload: T)`
Emits an event. Matches are found synchronously, and handlers are spawned asynchronously.

## Wildcard Matching

- `*`: Matches a single segment.
  - `user.*` matches `user.created`, but not `user.created.failed`.
- `#`: Matches zero or more remaining segments.
  - `user.#` matches `user.created`, `user.created.failed`, and `user`.

## License

MIT
