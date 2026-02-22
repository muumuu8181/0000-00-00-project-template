import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { HttpClient } from '../src/http-client.js';
import { setGlobalDispatcher, MockAgent, getGlobalDispatcher, Dispatcher } from 'undici';

describe('HttpClient', () => {
  let client: HttpClient;
  let mockAgent: MockAgent;
  let originalDispatcher: Dispatcher;

  beforeEach(() => {
    originalDispatcher = getGlobalDispatcher();
    mockAgent = new MockAgent();
    mockAgent.disableNetConnect();
    setGlobalDispatcher(mockAgent);
    client = new HttpClient();
  });

  afterEach(() => {
    setGlobalDispatcher(originalDispatcher);
    mockAgent.close();
  });

  it('should make a GET request and return JSON', async () => {
    const mockPool = mockAgent.get('https://api.example.com');
    mockPool.intercept({
      path: '/data',
      method: 'GET',
    }).reply(200, JSON.stringify({ message: 'success' }), {
      headers: { 'content-type': 'application/json' }
    });

    const result = await client.makeRequest({
      url: 'https://api.example.com/data',
      method: 'GET',
    });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ message: 'success' });
    expect(result.headers['content-type']).toBe('application/json');
  });

  it('should make a POST request with body', async () => {
    const mockPool = mockAgent.get('https://api.example.com');
    mockPool.intercept({
      path: '/submit',
      method: 'POST',
      body: JSON.stringify({ name: 'test' }),
    }).reply(201, JSON.stringify({ id: 1 }), {
      headers: { 'content-type': 'application/json' }
    });

    const result = await client.makeRequest({
      url: 'https://api.example.com/submit',
      method: 'POST',
      body: { name: 'test' },
    });

    expect(result.status).toBe(201);
    expect(result.body).toEqual({ id: 1 });
  });

  it('should handle XML response', async () => {
    const mockPool = mockAgent.get('https://api.example.com');
    const xml = '<root><message>hello</message></root>';
    mockPool.intercept({
      path: '/xml',
      method: 'GET',
    }).reply(200, xml, {
      headers: { 'content-type': 'application/xml' }
    });

    const result = await client.makeRequest({
      url: 'https://api.example.com/xml',
      method: 'GET',
    });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ root: { message: 'hello' } });
  });

  it('should handle 404 error', async () => {
    const mockPool = mockAgent.get('https://api.example.com');
    mockPool.intercept({
      path: '/404',
      method: 'GET',
    }).reply(404, 'Not Found');

    const result = await client.makeRequest({
      url: 'https://api.example.com/404',
      method: 'GET',
    });

    expect(result.status).toBe(404);
    expect(result.rawBody).toBe('Not Found');
  });

  it('should throw error on network failure', async () => {
    const mockPool = mockAgent.get('https://api.example.com');
    mockPool.intercept({
        path: '/fail',
        method: 'GET'
    }).replyWithError(new Error('Network error'));

    await expect(client.makeRequest({
      url: 'https://api.example.com/fail',
      method: 'GET',
    })).rejects.toThrow('Network error');
  });
});
