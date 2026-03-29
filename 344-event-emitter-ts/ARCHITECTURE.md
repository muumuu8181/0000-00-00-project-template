# Architecture

This document describes the internal design and data structures of the `EventEmitter` implementation.

## Overview

The `EventEmitter` class manages subscriptions, event emission, and middleware execution. It leverages TypeScript generics to ensure type safety for event names and arguments.

## Data Structures

### Listeners Map

```typescript
private listeners: Map<keyof M, Set<Listener<any>>>
```

- **Description**: Stores event listeners.
- **Key**: Event name (string or symbol).
- **Value**: A `Set` of listener functions. Using a `Set` ensures uniqueness and efficient O(1) add/remove operations.
- **Complexity**:
  - `on`: O(1)
  - `off`: O(1)
  - `emit`: O(N) where N is the number of listeners for the event.

### Wildcard Listeners

```typescript
private wildcardListeners: Set<WildcardListener<M>>
```

- **Description**: Stores listeners that receive all events.
- **Value**: A `Set` of wildcard listener functions.
- **Complexity**:
  - `onWildcard`: O(1)
  - `offWildcard`: O(1)
  - `emit`: O(W) where W is the number of wildcard listeners.

### Middlewares

```typescript
private middlewares: Set<Middleware<M>>
```

- **Description**: Stores middleware functions executed before event listeners.
- **Value**: A `Set` of middleware functions.
- **Complexity**:
  - `use`: O(1)
  - `unuse`: O(1)
  - `emit`: O(M) where M is the number of middlewares (plus listener execution).

## Event Emission Flow

When `emit(event, ...args)` is called, the following steps occur:

1.  **Middleware Execution**:
    - Middlewares are executed in the order they were added.
    - Each middleware receives `(event, args, next)`.
    - `next` is a function that triggers the next middleware in the chain.
    - This creates a recursive dispatch mechanism (similar to Koa/Redux middleware).

2.  **Listener Execution** (triggered after all middlewares call `next`):
    - **Wildcard Listeners**: All registered wildcard listeners are executed concurrently.
    - **Specific Listeners**: Listeners registered for the specific `event` are executed concurrently.
    - All executions are wrapped in `Promise.resolve()` to handle both synchronous and asynchronous listeners uniformly.

3.  **Completion**:
    - `Promise.all()` is used to wait for all listeners (wildcard + specific) to complete.
    - If any listener throws an error (or returns a rejected Promise), `emit` will reject.

## Generics and Type Safety

The class `EventEmitter<M extends EventMap>` uses generics to enforce type safety.
- `EventMap` is a record mapping event names to argument tuples.
- Methods like `on`, `off`, `emit` use `K extends keyof M` to ensure only valid event names and matching arguments are used.
