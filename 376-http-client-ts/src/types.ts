/**
 * Supported HTTP methods.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

/**
 * Configuration for the HttpClient instance.
 */
export interface HttpClientConfig {
  /** Base URL to prepend to requests with relative URLs. */
  baseURL?: string;
  /** Request timeout in milliseconds. */
  timeout?: number;
  /** Number of retry attempts for failed requests. */
  retries?: number;
  /** Base delay for exponential backoff in milliseconds. */
  retryDelay?: number;
  /** Default headers to send with every request. */
  headers?: Record<string, string>;
  /** Configuration for the Circuit Breaker. */
  circuitBreaker?: CircuitBreakerConfig;
}

/**
 * Configuration for the Circuit Breaker.
 */
export interface CircuitBreakerConfig {
  /** Number of failures before opening the circuit. */
  failureThreshold: number;
  /** Time in milliseconds to wait before attempting a request in HALF_OPEN state. */
  resetTimeout: number;
}

/**
 * Configuration for an individual request.
 */
export interface RequestConfig {
  /** Custom headers for the request. */
  headers?: Record<string, string>;
  /** URL query parameters. */
  params?: Record<string, string | number | boolean>;
  /** Request timeout in milliseconds. */
  timeout?: number;
  /** Number of retry attempts. Overrides global config. */
  retries?: number;
  /** Request body. */
  body?: unknown;
}

/**
 * Represents an HTTP response.
 * @template T The type of the response data.
 */
export interface HttpResponse<T = unknown> {
  /** The response data. */
  data: T;
  /** The HTTP status code. */
  status: number;
  /** The HTTP status text. */
  statusText: string;
  /** The response headers. */
  headers: Record<string, string | string[] | undefined>;
}

/**
 * Internal configuration for a request, including URL and method.
 */
export interface InternalRequestConfig extends RequestConfig {
  /** The URL of the request. */
  url: string;
  /** The HTTP method of the request. */
  method: HttpMethod;
  /** The base URL. */
  baseURL?: string;
}

/**
 * Interceptor definition.
 * @template V The type of value being intercepted.
 */
export interface Interceptor<V> {
  /** Function called when the promise is fulfilled. */
  onFulfilled?: (value: V) => V | Promise<V>;
  /** Function called when the promise is rejected. */
  onRejected?: (error: any) => any;
}

/**
 * Manages a set of interceptors.
 * @template V The type of value being intercepted.
 */
export interface InterceptorManager<V> {
  /**
   * Add a new interceptor to the stack.
   * @param onFulfilled Function to call on fulfillment.
   * @param onRejected Function to call on rejection.
   * @returns The ID of the interceptor.
   */
  use(onFulfilled?: (value: V) => V | Promise<V>, onRejected?: (error: any) => any): number;

  /**
   * Remove an interceptor by ID.
   * @param id The ID of the interceptor to remove.
   */
  eject(id: number): void;

  /**
   * Iterate over all interceptors.
   * @param fn Function to execute for each interceptor.
   */
  forEach(fn: (interceptor: Interceptor<V>) => void): void;
}
