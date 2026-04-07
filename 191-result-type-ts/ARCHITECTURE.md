# Architecture

## Overview

The `191-result-type-ts` library implements the `Result<T, E>` monad pattern. This pattern is widely used in functional programming (Haskell's `Either`) and system programming (Rust's `Result`) to represent operations that can succeed or fail.

## Components

The core components are:

- **`Result<T, E>`**: Abstract base class defining the monadic interface.
- **`Ok<T, E>`**: Concrete subclass representing a successful computation containing a value of type `T`.
- **`Err<T, E>`**: Concrete subclass representing a failed computation containing an error of type `E`.

## Design Decisions

### Class-Based vs Functional

We chose a **Class-based Discriminated Union** approach.

- **Pros**:
  - Ergonomic method chaining (`.map(...).flatMap(...)`) is native to JS/TS.
  - `instanceof` checks work correctly.
  - Strong typing with TypeScript's control flow analysis (e.g., inside `if (result.isOk())`, `result` is narrowed to `Ok<T, E>`).
- **Cons**: slightly more verbose implementation than pure functions.

### Monadic Interface

The library adheres to standard Monadic laws (associativity, identity) implicitly through its `flatMap` (bind) and `map` operations.

### Error Handling Strategy

- **Exceptions**: We avoid throwing exceptions for control flow. Exceptions are reserved for truly exceptional states (programmer errors, unrecoverable system faults).
- **Values**: Errors are values (`E`). They must be handled or propagated explicitly.
- **Utilities**: `Result.try()` and `Result.fromPromise()` bridge the gap between exception-throwing JS/TS code and Result-based code.

## Flow

1.  **Creation**: Use `ok(value)` or `err(error)` factory functions.
2.  **Transformation**: Use `.map(fn)` to transform success values. Use `.mapErr(fn)` to transform errors.
3.  **Chaining**: Use `.flatMap(fn)` (or `.andThen`) to chain operations that return a `Result`. This is the "Railway" part of ROP. If any step returns `Err`, the chain short-circuits and returns that `Err`.
4.  **Consumption**: Use `.match({ ok, err })` to extract the value at the end of the pipeline, or check `.isOk()`/`.isErr()` for imperative flow control.

## Diagram (Conceptual)

```mermaid
graph LR
    Input -->|Step 1| Result1{Ok?}
    Result1 -- Yes --> Step2[Next Operation]
    Result1 -- No --> Error[Return Err]
    Step2 --> Result2{Ok?}
    Result2 -- Yes --> Success[Return Ok]
    Result2 -- No --> Error
```
