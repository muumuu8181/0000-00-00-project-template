import { InternalRequestConfig, HttpResponse } from './types';

/**
 * Error thrown when an HTTP request fails.
 */
export class HttpError extends Error {
  /** The configuration of the request that failed. */
  public config?: InternalRequestConfig;
  /** The response received, if any. */
  public response?: HttpResponse;

  /**
   * Creates a new HttpError.
   * @param message Error message.
   * @param config Request configuration.
   * @param response Response object.
   */
  constructor(message: string, config?: InternalRequestConfig, response?: HttpResponse) {
    super(message);
    this.name = 'HttpError';
    this.config = config;
    this.response = response;
  }
}

/**
 * Error thrown when a request times out.
 */
export class TimeoutError extends Error {
  /** The configuration of the request that timed out. */
  public config?: InternalRequestConfig;

  /**
   * Creates a new TimeoutError.
   * @param message Error message.
   * @param config Request configuration.
   */
  constructor(message: string, config?: InternalRequestConfig) {
    super(message);
    this.name = 'TimeoutError';
    this.config = config;
  }
}

/**
 * Error thrown when a request is blocked by the Circuit Breaker.
 */
export class CircuitBreakerOpenError extends Error {
  /**
   * Creates a new CircuitBreakerOpenError.
   * @param message Error message.
   */
  constructor(message: string = 'Circuit Breaker is OPEN') {
    super(message);
    this.name = 'CircuitBreakerOpenError';
  }
}
