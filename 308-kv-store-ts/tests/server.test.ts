import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import http from 'http';
import { createServer } from '../src/server';
import { KVStore } from '../src/store';

describe('HTTP Server', () => {
  let store: KVStore<unknown>;
  let server: http.Server;

  beforeEach(() => {
    store = new KVStore<unknown>(100);
    server = createServer(store);
  });

  it('should get a key', async () => {
    store.set('key1', 'value1');
    const response = await request(server).get('/key1');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ value: 'value1' });
  });

  it('should return 404 for missing key', async () => {
    const response = await request(server).get('/missing');
    expect(response.status).toBe(404);
  });

  it('should put a key', async () => {
    const response = await request(server)
      .put('/key1')
      .send({ value: 'value1' });
    expect(response.status).toBe(200);
    expect(store.get('key1')).toBe('value1');
  });

  it('should return 400 for invalid put body', async () => {
    const response = await request(server)
        .put('/key1')
        .send({}); // Missing value
    expect(response.status).toBe(400);
  });

  it('should delete a key', async () => {
    store.set('key1', 'value1');
    const response = await request(server).delete('/key1');
    expect(response.status).toBe(200);
    expect(store.get('key1')).toBeNull();
  });

  it('should return 404 on delete missing key', async () => {
      const response = await request(server).delete('/missing');
      expect(response.status).toBe(404);
  });
});
