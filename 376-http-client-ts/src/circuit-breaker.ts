import { CircuitBreakerConfig } from './types';
import { CircuitBreakerOpenError } from './errors';

enum CircuitState {
  CLOSED,
  OPEN,
  HALF_OPEN,
}

/**
 * Implements the Circuit Breaker pattern to prevent cascading failures.
 */
export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failures: number = 0;
  private lastFailureTime: number = 0;
  private readonly failureThreshold: number;
  private readonly resetTimeout: number;

  /**
   * Creates a new CircuitBreaker.
   * @param config Configuration for the Circuit Breaker.
   */
  constructor(config: CircuitBreakerConfig) {
    this.failureThreshold = config.failureThreshold;
    this.resetTimeout = config.resetTimeout;
  }

  /**
   * Executes an async action wrapped in the Circuit Breaker.
   * @template T The return type of the action.
   * @param action The async action to execute.
   * @returns The result of the action.
   * @throws CircuitBreakerOpenError if the circuit is open.
   * @throws The error from the action if it fails.
   */
  public async execute<T>(action: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (Date.now() - this.lastFailureTime > this.resetTimeout) {
        this.state = CircuitState.HALF_OPEN;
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

  private onSuccess() {
    this.failures = 0;
    this.state = CircuitState.CLOSED;
  }

  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    if (this.failures >= this.failureThreshold) {
      this.state = CircuitState.OPEN;
    }
  }
}
