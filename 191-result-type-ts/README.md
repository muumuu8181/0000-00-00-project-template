# 191-result-type-ts

A robust, type-safe `Result<T, E>` monad for TypeScript, inspired by Rust. It enables Railway Oriented Programming (ROP) by encapsulating success and failure in a single type, eliminating the need for `try-catch` blocks and enabling clean error handling chains.

## Overview

Traditional exception handling in TypeScript (`try-catch`) often leads to messy, nested code and hidden control flow. `191-result-type-ts` solves this by treating errors as values.

- **Type-Safe**: Forces you to handle errors or propagate them explicitly.
- **Zero Dependencies**: Lightweight and fast.
- **Monadic**: Supports `map`, `flatMap` (bind), and `match` for declarative pipelines.
- **Async Support**: Utilities for working with Promises easily.

## Installation

```bash
npm install 191-result-type-ts
```

(Note: This is a placeholder package name. Clone this repository or copy the code to use.)

## Usage

Import `Result`, `ok`, or `err` to start using the library.

```typescript
import { Result, ok, err } from '191-result-type-ts';

// Creating Results
const success = ok(42);
const failure = err('Something went wrong');

// Unwrapping (not recommended unless you are sure)
console.log(success.unwrap()); // 42
// failure.unwrap(); // Throws Error
```

## Examples

### Railway Oriented Programming

Chain operations without worrying about exceptions at each step.

```typescript
import { ok, err, Result } from '191-result-type-ts';

function parseInput(input: string): Result<number, string> {
  const num = parseInt(input);
  if (isNaN(num)) return err('Not a number');
  return ok(num);
}

function double(num: number): Result<number, string> {
  return ok(num * 2);
}

function stringify(num: number): Result<string, string> {
  return ok(`Value is ${num}`);
}

const result = parseInput('10').flatMap(double).flatMap(stringify);

result.match({
  ok: (val) => console.log(val), // "Value is 20"
  err: (e) => console.error(e),
});
```

### Async Handling

Wrap promises safely.

```typescript
async function fetchData(): Promise<Result<Data, Error>> {
  return Result.fromPromise(apiCall());
}

const res = await fetchData();
if (res.isOk()) {
  console.log(res.value);
} else {
  console.error(res.error);
}
```

### Synchronous Try/Catch Wrapper

```typescript
const result = Result.try(() => {
  return JSON.parse(someJson);
});

// result is Result<any, unknown>
```

## Configuration

This library is designed to work best with TypeScript's **strict mode**.

Ensure your `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed design decisions.

The library uses an abstract `Result<T, E>` class with two concrete subclasses `Ok<T, E>` and `Err<T, E>`. This provides a familiar object-oriented API (`.map`, `.match`) while maintaining strict type safety through TypeScript's control flow analysis.
