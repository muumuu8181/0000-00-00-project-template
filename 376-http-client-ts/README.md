# HTTP Client Library for TypeScript

A robust HTTP client library for TypeScript applications, built on top of `undici`. It features retry logic with backoff, circuit breaker pattern, timeouts, request/response interceptors, and typed JSON responses.

## Features

-   **Retry**: Automatic retry on network errors and 5xx status codes with exponential backoff and jitter.
-   **Circuit Breaker**: Prevents cascading failures by monitoring request health.
-   **Interceptors**: Modify requests before they are sent and responses before they are returned.
-   **Typed JSON Responses**: Strongly typed response data.
-   **Timeouts**: Request timeout handling.
-   **Strict TypeScript**: Built with strict type checking.

## Installation

```bash
npm install 376-http-client-ts
```

## Usage

### Basic Usage

```typescript
import { HttpClient } from '376-http-client-ts';

interface User {
  id: number;
  name: string;
}

const client = new HttpClient({
  baseURL: 'https://api.example.com',
  timeout: 5000,
});

async function getUser(id: number) {
  try {
    const response = await client.get<User>(`/users/${id}`);
    console.log(response.data.name);
  } catch (error) {
    console.error('Request failed:', error);
  }
}
```

### Configuration

You can configure the client globally or per request.

```typescript
const client = new HttpClient({
  baseURL: 'https://api.example.com',
  timeout: 5000, // default: undefined (no timeout)
  retries: 3, // default: 0
  retryDelay: 1000, // default: 1000ms
  circuitBreaker: {
    failureThreshold: 5,
    resetTimeout: 30000, // 30s
  },
});
```

### Interceptors

Add request and response interceptors to modify behavior.

```typescript
// Request Interceptor
client.interceptors.request.use((config) => {
  config.headers = { ...config.headers, Authorization: 'Bearer token' };
  return config;
});

// Response Interceptor
client.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    throw error;
  }
);
```

### Circuit Breaker

The Circuit Breaker prevents the client from making requests to a failing service.

-   **CLOSED**: Normal operation.
-   **OPEN**: Fails immediately. Triggered after `failureThreshold` failures.
-   **HALF_OPEN**: Allows one request to verify service health after `resetTimeout`.

### Error Handling

The library throws specific errors:

-   `HttpError`: Request failed with status code outside 2xx range.
-   `TimeoutError`: Request timed out.
-   `CircuitBreakerOpenError`: Request blocked by Circuit Breaker.

## API Reference

### `HttpClient`

#### `constructor(config?: HttpClientConfig)`

Creates a new HttpClient instance.

#### `request<T>(config: RequestConfig): Promise<HttpResponse<T>>`

Performs an HTTP request.

#### `get<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `delete<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `patch<T>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `head<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>`
#### `options<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>`

## License

MIT
