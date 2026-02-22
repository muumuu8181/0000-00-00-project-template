/**
 * Represents the result of an operation that could succeed or fail.
 * This is a monadic type similar to Rust's Result or Haskell's Either.
 */
export abstract class Result<T, E> {
  /**
   * Checks if the result is an Ok instance.
   */
  abstract isOk(): this is Ok<T, E>;

  /**
   * Checks if the result is an Err instance.
   */
  abstract isErr(): this is Err<T, E>;

  /**
   * returns the contained Ok value, consuming the self value.
   * Panics if the value is an Err, with a panic message including the passed message and the content of the Err.
   * @param msg Message to throw if the result is Err
   */
  abstract expect(msg: string): T;

  /**
   * Unwraps the result, yielding the content of an Ok.
   * Throws if the value is an Err.
   */
  abstract unwrap(): T;

  /**
   * Returns the contained Ok value or a provided default.
   */
  abstract unwrapOr(defaultValue: T): T;

  /**
   * Returns the contained Ok value or computes it from a closure.
   */
  abstract unwrapOrElse(fn: (err: E) => T): T;

  /**
   * Maps a Result<T, E> to Result<U, E> by applying a function to a contained Ok value, leaving an Err value untouched.
   */
  abstract map<U>(fn: (val: T) => U): Result<U, E>;

  /**
   * Maps a Result<T, E> to Result<T, F> by applying a function to a contained Err value, leaving an Ok value untouched.
   */
  abstract mapErr<F>(fn: (err: E) => F): Result<T, F>;

  /**
   * Returns the provided Default result (if Err), or applies a function to the contained value (if Ok).
   * Also known as `flatMap` or `bind`.
   */
  abstract andThen<U, F>(fn: (val: T) => Result<U, F>): Result<U, E | F>;

  /**
   * Alias for `andThen`.
   */
  flatMap<U, F>(fn: (val: T) => Result<U, F>): Result<U, E | F> {
    return this.andThen(fn);
  }

  /**
   * Applies a function to the contained value (if Ok), or returns the provided default (if Err).
   */
  abstract match<U>(handlers: { ok: (val: T) => U; err: (err: E) => U }): U;

  /**
   * Creates a new Ok result.
   */
  static ok<T, E = never>(value: T): Result<T, E> {
    return new Ok<T, E>(value);
  }

  /**
   * Creates a new Err result.
   */
  static err<T = never, E = unknown>(error: E): Result<T, E> {
    return new Err<T, E>(error);
  }

  /**
   * Wraps a function execution in a try-catch block.
   */
  static try<T, E = unknown>(fn: () => T): Result<T, E> {
    try {
      return new Ok(fn());
    } catch (e) {
      return new Err(e as E);
    }
  }

  /**
   * Converts a Promise to a Promise<Result<T, E>>.
   */
  static async fromPromise<T, E = unknown>(promise: Promise<T>): Promise<Result<T, E>> {
    try {
      const value = await promise;
      return new Ok(value);
    } catch (e) {
      return new Err(e as E);
    }
  }
}

/**
 * Contains the success value.
 */
export class Ok<T, E> extends Result<T, E> {
  constructor(public readonly value: T) {
    super();
  }

  isOk(): this is Ok<T, E> {
    return true;
  }

  isErr(): this is Err<T, E> {
    return false;
  }

  expect(_msg: string): T {
    return this.value;
  }

  unwrap(): T {
    return this.value;
  }

  unwrapOr(_defaultValue: T): T {
    return this.value;
  }

  unwrapOrElse(_fn: (err: E) => T): T {
    return this.value;
  }

  map<U>(fn: (val: T) => U): Result<U, E> {
    return new Ok(fn(this.value));
  }

  mapErr<F>(_fn: (err: E) => F): Result<T, F> {
    // We cast this to any because strictly speaking, Result<T, E> is distinct from Result<T, F>
    // But since it's an Ok, the Error type parameter is phantom here.
    // However, to satisfy type system, we return a new Ok with the same value but strictly typed as <T, F>.
    return new Ok<T, F>(this.value);
  }

  andThen<U, F>(fn: (val: T) => Result<U, F>): Result<U, E | F> {
    return fn(this.value);
  }

  match<U>(handlers: { ok: (val: T) => U; err: (err: E) => U }): U {
    return handlers.ok(this.value);
  }
}

/**
 * Contains the error value.
 */
export class Err<T, E> extends Result<T, E> {
  constructor(public readonly error: E) {
    super();
  }

  isOk(): this is Ok<T, E> {
    return false;
  }

  isErr(): this is Err<T, E> {
    return true;
  }

  expect(msg: string): T {
    throw new Error(`${msg}: ${String(this.error)}`);
  }

  unwrap(): T {
    if (this.error instanceof Error) {
      throw this.error;
    }
    throw new Error(`Called unwrap on an Err value: ${String(this.error)}`);
  }

  unwrapOr(defaultValue: T): T {
    return defaultValue;
  }

  unwrapOrElse(fn: (err: E) => T): T {
    return fn(this.error);
  }

  map<U>(_fn: (val: T) => U): Result<U, E> {
    return new Err<U, E>(this.error);
  }

  mapErr<F>(fn: (err: E) => F): Result<T, F> {
    return new Err(fn(this.error));
  }

  andThen<U, F>(_fn: (val: T) => Result<U, F>): Result<U, E | F> {
    return new Err<U, E | F>(this.error);
  }

  match<U>(handlers: { ok: (val: T) => U; err: (err: E) => U }): U {
    return handlers.err(this.error);
  }
}

export const ok = Result.ok;
export const err = Result.err;
