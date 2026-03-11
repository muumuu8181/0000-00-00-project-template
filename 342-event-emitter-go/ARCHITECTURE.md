# Architecture

## Design Overview

The `Emitter` struct uses a `map[string][]listener` to store subscriptions. A `sync.RWMutex` protects concurrent access to this map.

## Topic Matching

Topics are treated as dot-separated strings.
- **Matching Logic**: We iterate over all registered patterns in the map to find matching subscriptions, supporting wildcards.
- **Wildcard Logic**:
  - `*` matches any single segment.
  - `#` matches the rest of the topic segments.

## Event Dispatch

### Synchronous (`Emit`)
1. Acquires a Read Lock to copy middlewares.
2. Acquires a Write Lock to identify matching listeners and handle `Once` removal.
3. Iterates over matching listeners.
4. Uses `reflect` to check argument types against the handler's signature.
5. Invokes the handler via `reflect.Value.Call`.
6. Middlewares wrap the entire execution process.

### Asynchronous (`EmitAsync`)
Same as synchronous dispatch, but the actual handler invocation is wrapped in a `go func()`. Note that middleware execution remains synchronous to allow interception logic (e.g., cancellation or logging) before spawning goroutines.

## Reflection and Type Safety

We use Go's `reflect` package to allow dynamic handler signatures (e.g., `func(int)` instead of `func(interface{})`).
- `Subscribe` verifies the handler is a function.
- `Emit` verifies the number of arguments matches the handler's input count.
- `Emit` attempts to assign or convert arguments to match the handler's parameter types. If a mismatch occurs, the handler is skipped to prevent panics.

## Thread Safety

- `sync.RWMutex` ensures that `Subscribe` and `Unsubscribe` are safe to call concurrently.
- `Emit` captures a snapshot of listeners while holding the lock, ensuring that concurrent modifications do not affect the current dispatch loop.
