# 308-kv-store-ts

In-memory key-value store with TTL expiry, LRU eviction, JSON persistence, and HTTP REST API. Implemented in TypeScript.

## Features

- **In-Memory Storage**: Fast access using Map.
- **LRU Eviction**: O(1) eviction using Doubly Linked List + Map.
- **TTL Expiry**: Lazy expiration and strict TTL support.
- **Persistence**: JSON-based save/load to disk.
- **HTTP API**: Simple REST interface.
- **Typed**: Written in TypeScript with generics.

## Installation

```bash
cd 308-kv-store-ts
npm install
```

## Usage

### CLI

Start the server:

```bash
npm start -- --port=3000 --data=store.json
```

### Library

```typescript
import { KVStore } from './src/store';

const store = new KVStore<string>(100); // Capacity 100

// Set
store.set('key', 'value', 60); // TTL 60s

// Get
const val = store.get('key');

// Save
await store.save('backup.json');
```

## API Reference

### `KVStore<T>`

- `constructor(capacity: number)`: Initialize with max capacity.
- `set(key: string, value: T, ttl?: number)`: Set value with optional TTL (seconds).
- `get(key: string): T | null`: Get value. Returns null if missing/expired.
- `delete(key: string): boolean`: Delete key.
- `clear()`: Clear all data.
- `size()`: Get current item count.
- `save(path: string): Promise<void>`: Save to JSON file.
- `load(path: string): Promise<void>`: Load from JSON file.

## HTTP API

- `GET /:key`: Get value. Returns `{ "value": ... }` or 404.
- `PUT /:key`: Set value. Body: `{ "value": "...", "ttl": 60 }`. Returns 200.
- `DELETE /:key`: Delete key. Returns 200 or 404.

## Development

- `make test`: Run tests.
- `make lint`: Run linter.
- `make build`: Build TypeScript.
