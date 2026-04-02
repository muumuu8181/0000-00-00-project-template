import { request } from 'undici';
import {
  HttpClientConfig,
  InternalRequestConfig,
  RequestConfig,
  HttpResponse,
  InterceptorManager,
} from './types';
import { HttpError, TimeoutError, CircuitBreakerOpenError } from './errors';
import { CircuitBreaker } from './circuit-breaker';
import { withRetry } from './retry';
import { InterceptorManagerImpl } from './interceptor';

/**
 * Main HTTP Client class.
 */
export class HttpClient {
  private config: HttpClientConfig;
  private circuitBreaker?: CircuitBreaker;
  /**
   * Interceptors for requests and responses.
   */
  public interceptors: {
    request: InterceptorManager<InternalRequestConfig>;
    response: InterceptorManager<HttpResponse>;
  };

  /**
   * Creates a new HttpClient instance.
   * @param config Configuration options.
   */
  constructor(config: HttpClientConfig = {}) {
    this.config = config;
    if (config.circuitBreaker) {
      this.circuitBreaker = new CircuitBreaker(config.circuitBreaker);
    }
    this.interceptors = {
      request: new InterceptorManagerImpl<InternalRequestConfig>(),
      response: new InterceptorManagerImpl<HttpResponse>(),
    };
  }

  /**
   * Performs an HTTP request.
   * @template T The type of the response data.
   * @param config The request configuration.
   * @returns A promise resolving to the response.
   */
  public async request<T = unknown>(
    config: InternalRequestConfig
  ): Promise<HttpResponse<T>> {
    // Merge global config
    const mergedConfig: InternalRequestConfig = {
      ...this.config,
      ...config,
      headers: {
        ...this.config.headers,
        ...config.headers,
      },
    };

    let promise: Promise<InternalRequestConfig> = Promise.resolve(mergedConfig);

    this.interceptors.request.forEach(({ onFulfilled, onRejected }) => {
      promise = promise.then(
        onFulfilled as ((value: InternalRequestConfig) => InternalRequestConfig | PromiseLike<InternalRequestConfig>) | undefined | null,
        onRejected
      );
    });

    let responsePromise: Promise<HttpResponse<T>> = promise.then((cfg) => this.dispatchRequest<T>(cfg));

    this.interceptors.response.forEach(({ onFulfilled, onRejected }) => {
      responsePromise = responsePromise.then(
        onFulfilled as ((value: HttpResponse<T>) => HttpResponse<T> | PromiseLike<HttpResponse<T>>) | undefined | null,
        onRejected
      );
    });

    return responsePromise;
  }

  private async dispatchRequest<T>(
    config: InternalRequestConfig
  ): Promise<HttpResponse<T>> {
    const execute = async () => {
      try {
        const { url, method, headers, body, timeout, baseURL, params } = config;

        let fullUrl = url;
        if (baseURL && !/^https?:\/\//i.test(url)) {
          const base = baseURL.endsWith('/') ? baseURL : `${baseURL}/`;
          const path = url.startsWith('/') ? url.slice(1) : url;
          fullUrl = `${base}${path}`;
        }

        if (params) {
          const dummyBase = 'http://localhost';
          const urlObj = new URL(fullUrl, dummyBase);

          Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined) {
              urlObj.searchParams.append(key, String(value));
            }
          });

          if (/^https?:\/\//i.test(fullUrl)) {
            fullUrl = urlObj.toString();
          } else {
            fullUrl = urlObj.pathname + urlObj.search;
          }
        }

        // Timeout handling
        const controller = new AbortController();
        const timeoutId = timeout ? setTimeout(() => controller.abort(), timeout) : undefined;

        const response = await request(fullUrl, {
          method: method as any,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        } as any);

        if (timeoutId) clearTimeout(timeoutId);

        // Read body
        let data: T;
        try {
           // If content-type is json
           const contentType = response.headers['content-type'];
           if (contentType && (typeof contentType === 'string' && contentType.includes('application/json'))) {
             data = (await response.body.json()) as T;
           } else {
             data = (await response.body.text()) as unknown as T;
           }
        } catch (e) {
          data = {} as T;
        }

        const httpResponse: HttpResponse<T> = {
          data,
          status: response.statusCode,
          statusText: '', // Undici doesn't give status text easily
          headers: response.headers as Record<string, string | string[] | undefined>,
        };

        if (response.statusCode >= 200 && response.statusCode < 300) {
          return httpResponse;
        } else {
          throw new HttpError(
            `Request failed with status code ${response.statusCode}`,
            config,
            httpResponse as HttpResponse
          );
        }
      } catch (error: any) {
        if (error.name === 'AbortError') {
            throw new TimeoutError(`Request timed out after ${config.timeout}ms`, config);
        }
        // Wrap other errors
        if (error instanceof HttpError) throw error;
        throw new HttpError(error.message, config);
      }
    };

    // Apply Circuit Breaker
    const withCircuitBreaker = async () => {
      if (this.circuitBreaker) {
        return this.circuitBreaker.execute(execute);
      }
      return execute();
    };

    // Apply Retry
    return withRetry(
      withCircuitBreaker,
      config.retries ?? this.config.retries ?? 0,
      this.config.retryDelay ?? 1000,
      (error) => {
        // Retry on network errors or 5xx
        if (error instanceof HttpError && error.response) {
            return error.response.status >= 500;
        }
        if (error instanceof TimeoutError) return true;
        if (error instanceof CircuitBreakerOpenError) return false;
        return true; // Network errors
      }
    );
  }

  /**
   * Performs a GET request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public get<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'GET' });
  }

  /**
   * Performs a POST request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param data Request body.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'POST', body: data });
  }

  /**
   * Performs a PUT request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param data Request body.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'PUT', body: data });
  }

  /**
   * Performs a DELETE request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public delete<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'DELETE' });
  }

  /**
   * Performs a PATCH request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param data Request body.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'PATCH', body: data });
  }

  /**
   * Performs a HEAD request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public head<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'HEAD' });
  }

  /**
   * Performs an OPTIONS request.
   * @template T The type of the response data.
   * @param url The URL.
   * @param config Request configuration.
   * @returns A promise resolving to the response.
   */
  public options<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>({ ...config, url, method: 'OPTIONS' });
  }
}
