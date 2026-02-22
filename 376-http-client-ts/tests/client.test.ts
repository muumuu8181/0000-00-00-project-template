import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { HttpClient } from '../src/client';
import { HttpError, TimeoutError, CircuitBreakerOpenError } from '../src/errors';
import * as undici from 'undici';

vi.mock('undici', () => ({
  request: vi.fn(),
}));

describe('HttpClient', () => {
  let client: HttpClient;
  const mockRequest = undici.request as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new HttpClient({ baseURL: 'http://test.com' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should make a GET request', async () => {
    mockRequest.mockResolvedValue({
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: {
        json: async () => ({ id: 1 }),
      },
    });

    const response = await client.get<{ id: number }>('/users/1');
    expect(response.status).toBe(200);
    expect(response.data.id).toBe(1);
    expect(mockRequest).toHaveBeenCalledWith('http://test.com/users/1', expect.objectContaining({
      method: 'GET',
    }));
  });

  it('should handle request failure (404)', async () => {
    mockRequest.mockResolvedValue({
      statusCode: 404,
      headers: {},
      body: {
        text: async () => 'Not Found',
      },
    });

    await expect(client.get('/users/1')).rejects.toThrow(HttpError);
    await expect(client.get('/users/1')).rejects.toThrow('Request failed with status code 404');
  });

  it('should handle timeout', async () => {
    mockRequest.mockImplementation(async (_url, _options) => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return {
        statusCode: 200,
      };
    });
    // AbortError simulation
    const error = new Error('The operation was aborted');
    error.name = 'AbortError';
    mockRequest.mockRejectedValue(error);

    await expect(client.get('/users/1', { timeout: 50 })).rejects.toThrow(TimeoutError);
  });

  it('should retry on 500 error', async () => {
    mockRequest
      .mockResolvedValueOnce({
        statusCode: 500,
        headers: {},
        body: { text: async () => 'Server Error' },
      })
      .mockResolvedValueOnce({
        statusCode: 200,
        headers: { 'content-type': 'application/json' },
        body: { json: async () => ({ success: true }) },
      });

    const response = await client.get('/retry', { retries: 1, retryDelay: 10 });
    expect(response.status).toBe(200);
    expect(mockRequest).toHaveBeenCalledTimes(2);
  });

  it('should open circuit breaker after failures', async () => {
    const cbClient = new HttpClient({
      circuitBreaker: { failureThreshold: 2, resetTimeout: 100 },
      retryDelay: 1,
      retries: 0 // Disable retry to test CB explicitly
    });

    mockRequest.mockResolvedValue({
      statusCode: 500,
      headers: {},
      body: { text: async () => 'Error' },
    });

    await expect(cbClient.get('/fail')).rejects.toThrow(HttpError); // 1
    await expect(cbClient.get('/fail')).rejects.toThrow(HttpError); // 2

    // Now CB is OPEN
    await expect(cbClient.get('/fail')).rejects.toThrow(CircuitBreakerOpenError);
  });

  it('should use request interceptors', async () => {
    client.interceptors.request.use((config) => {
      config.headers = { ...config.headers, 'X-Custom': 'test' };
      return config;
    });

    mockRequest.mockResolvedValue({
      statusCode: 200,
      headers: {},
      body: { json: async () => ({}) },
    });

    await client.get('/test');
    expect(mockRequest).toHaveBeenCalledWith(
      expect.stringContaining('/test'),
      expect.objectContaining({
        headers: expect.objectContaining({ 'X-Custom': 'test' }),
      })
    );
  });

  it('should use response interceptors', async () => {
    client.interceptors.response.use((response) => {
      response.data = { modified: true };
      return response;
    });

    mockRequest.mockResolvedValue({
      statusCode: 200,
      headers: { 'content-type': 'application/json' },
      body: { json: async () => ({ original: true }) },
    });

    const response = await client.get('/test');
    expect(response.data).toEqual({ modified: true });
  });

  it('should handle query params', async () => {
    mockRequest.mockResolvedValue({
      statusCode: 200,
      headers: {},
      body: { json: async () => ({}) },
    });

    await client.get('/search', { params: { q: 'foo', page: 1 } });

    expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('?q=foo&page=1'),
        expect.anything()
    );
  });
});
