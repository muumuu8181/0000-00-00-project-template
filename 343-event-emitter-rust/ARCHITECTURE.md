# Architecture

## Design Overview

The library is built around the `EventEmitter<T>` struct, which encapsulates a thread-safe, shared map of subscriptions.

### Thread Safety

- The `EventEmitter` struct uses `Arc<RwLock<HashMap<Uuid, Subscription<T>>>>`.
  - `Arc` allows multiple owners and safe cloning across threads.
  - `RwLock` ensures read/write access concurrency, allowing multiple readers (for emitting) but exclusive access for writers (for subscribing/unsubscribing).
  - `HashMap` provides O(1) removal of subscriptions.

### Handler Execution

- Handlers are defined as `Arc<dyn Fn(T) -> BoxFuture<'static, ()> + Send + Sync + 'static>`.
- When an event is emitted, matching handlers are collected under a `RwLock` read lock.
- If any `once` handlers are found, the read lock is dropped, and a write lock is acquired to atomically remove them.
- All collected handlers are executed concurrently using `tokio::spawn`. This ensures that slow handlers do not block the emit process or other handlers.

### Wildcard Matching

The library implements an MQTT-style matching algorithm:
- `*`: Matches exactly one segment.
  - Example: `a.*` matches `a.b`.
  - Example: `a.*.c` matches `a.b.c`.
- `#`: Matches zero or more remaining segments.
  - Example: `a.#` matches `a`, `a.b`, `a.b.c`.

### Once Semantics

- `once` handlers are marked with a flag in the `Subscription` struct.
- During `emit`, if a matching subscription is flagged as `once`, it is removed from the subscription list before execution.
- This removal is protected by a write lock to prevent race conditions where a `once` handler might be executed multiple times by concurrent emits.

## Error Handling

The library uses `thiserror` for defining custom error types, although currently, most operations are infallible (panics on lock poisoning, which is standard Rust behavior for sync primitives).
