import { EventEmitter } from "events";
import { CircuitBreakerOpenError } from "./errors.js";

/**
 * Circuit Breaker States
 */
export enum CircuitBreakerState {
  CLOSED = "CLOSED",
  OPEN = "OPEN",
  HALF_OPEN = "HALF_OPEN",
}

/**
 * Configuration options for the Circuit Breaker
 */
export interface CircuitBreakerOptions {
  /**
   * The number of failures required to trip the breaker to OPEN state.
   * Default: 5
   */
  failureThreshold?: number;

  /**
   * The time in milliseconds to wait before switching from OPEN to HALF_OPEN.
   * Default: 10000ms (10s)
   */
  resetTimeout?: number;
}

/**
 * A Circuit Breaker implementation for managing fault tolerance.
 *
 * @example
 * ```ts
 * const breaker = new CircuitBreaker({ failureThreshold: 3, resetTimeout: 5000 });
 * try {
 *   const result = await breaker.fire(async () => await fetchData());
 * } catch (err) {
 *   // Handle error
 * }
 * ```
 */
export class CircuitBreaker extends EventEmitter {
  private state: CircuitBreakerState = CircuitBreakerState.CLOSED;
  private failureCount: number = 0;
  private nextAttempt: number = 0;

  private readonly failureThreshold: number;
  private readonly resetTimeout: number;

  constructor(options: CircuitBreakerOptions = {}) {
    super();
    this.failureThreshold = options.failureThreshold ?? 5;
    this.resetTimeout = options.resetTimeout ?? 10000;
  }

  /**
   * Wraps an async function call with circuit breaker logic.
   *
   * @param action The async function to execute
   * @returns The result of the action
   * @throws {CircuitBreakerOpenError} If the circuit is open
   */
  public async fire<T>(action: () => Promise<T>): Promise<T> {
    if (this.state === CircuitBreakerState.OPEN) {
      if (Date.now() >= this.nextAttempt) {
        this.transitionTo(CircuitBreakerState.HALF_OPEN);
      } else {
        throw new CircuitBreakerOpenError();
      }
    }

    try {
      const result = await action();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Returns the current state of the circuit breaker.
   */
  public getState(): CircuitBreakerState {
    return this.state;
  }

  private onSuccess(): void {
    this.emit("success");
    if (this.state !== CircuitBreakerState.CLOSED) {
      this.transitionTo(CircuitBreakerState.CLOSED);
    } else {
      this.failureCount = 0;
    }
  }

  private onFailure(): void {
    this.emit("failure");
    if (this.state === CircuitBreakerState.HALF_OPEN) {
      this.transitionTo(CircuitBreakerState.OPEN);
      return;
    }

    if (this.state === CircuitBreakerState.CLOSED) {
      this.failureCount++;
      if (this.failureCount >= this.failureThreshold) {
        this.transitionTo(CircuitBreakerState.OPEN);
      }
    }
  }

  private transitionTo(newState: CircuitBreakerState): void {
    this.state = newState;

    if (newState === CircuitBreakerState.OPEN) {
      this.nextAttempt = Date.now() + this.resetTimeout;
      this.emit("open");
    } else if (newState === CircuitBreakerState.CLOSED) {
      this.failureCount = 0;
      this.emit("close");
    } else if (newState === CircuitBreakerState.HALF_OPEN) {
      this.emit("halfOpen");
    }
  }
}
