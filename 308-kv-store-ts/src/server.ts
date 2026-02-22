import http from 'http';
import { KVStore } from './store';

const getBody = (req: http.IncomingMessage): Promise<unknown> => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        if (!body) {
          resolve({});
          return;
        }
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', (err) => {
      reject(err);
    });
  });
};

export const createHandler =
  (store: KVStore) =>
  async (
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ): Promise<void> => {
    // Set JSON content type by default
  res.setHeader('Content-Type', 'application/json');

  const { method, url } = req;

  if (!url || url === '/') {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  // Simple path parsing: Remove leading slash
  // If url is /key, key is 'key'
  const key = url.slice(1);

  try {
    if (method === 'GET') {
      const value = store.get(key);
      if (value === null) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Key not found' }));
      } else {
        res.statusCode = 200;
        res.end(JSON.stringify({ value }));
      }
    } else if (method === 'PUT') {
      try {
        const body = (await getBody(req)) as { value?: unknown; ttl?: unknown };
        if (body.value === undefined) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Missing value in body' }));
          return;
        }

        const ttl =
          body.ttl && typeof body.ttl === 'number' ? body.ttl : undefined;
        store.set(key, body.value, ttl);

        res.statusCode = 200;
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    } else if (method === 'DELETE') {
      const deleted = store.delete(key);
      if (deleted) {
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true }));
      } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Key not found' }));
      }
    } else {
      res.statusCode = 405;
      res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
  } catch (err: unknown) {
    console.error(err);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
};

export const createServer = (store: KVStore): http.Server => {
  return http.createServer(createHandler(store));
};
