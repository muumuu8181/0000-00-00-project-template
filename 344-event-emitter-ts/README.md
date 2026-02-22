# Typed Event Emitter (TypeScript)

A lightweight, strictly typed event emitter for TypeScript with support for async listeners, wildcards, and middleware. Zero runtime dependencies.

## Features

- **Strictly Typed**: Leverages TypeScript generics for type-safe event maps.
- **Async Support**: Listeners can return `Promise<void>`, and `emit` awaits them.
- **Wildcard**: Listen to all events with `onWildcard`.
- **Middleware**: Intercept and modify events with `use`.
- **Once**: Automatic unsubscription after one execution.
- **Zero Dependencies**: Pure TypeScript implementation.

## Installation

```bash
npm install 344-event-emitter-ts
```

## Usage

### Basic Usage

```typescript
import { EventEmitter } from '344-event-emitter-ts';

// Define your event map
interface MyEvents {
  'user:login': [userId: string, timestamp: number];
  'user:logout': [userId: string];
}

const emitter = new EventEmitter<MyEvents>();

// Subscribe
emitter.on('user:login', (userId, timestamp) => {
  console.log(`User ${userId} logged in at ${timestamp}`);
});

// Emit
await emitter.emit('user:login', 'alice', Date.now());
```

### Async Listeners

```typescript
emitter.on('user:logout', async (userId) => {
  // await db.updateStatus(userId, 'offline');
  console.log(`Async logout for ${userId}`);
});

// emit awaits all listeners
await emitter.emit('user:logout', 'alice');
```

### Wildcard Listeners

```typescript
emitter.onWildcard((event, ...args) => {
  console.log(`Event ${event} fired with args:`, args);
});
```

### Middleware

Middleware can intercept events, modify arguments, or prevent emission.

```typescript
emitter.use(async (event, args, next) => {
  console.log(`Middleware: ${event}`);
  // Modify args or do side effects
  await next(...args);
  console.log(`Middleware: ${event} done`);
});
```

## API

### `on(event, listener)`
Subscribe to an event.

### `off(event, listener)`
Unsubscribe from an event.

### `once(event, listener)`
Subscribe to an event once.

### `emit(event, ...args)`
Emit an event. Returns a `Promise<void>` that resolves when all listeners (and middleware) have completed.

### `onWildcard(listener)`
Subscribe to all events.

### `offWildcard(listener)`
Unsubscribe from wildcard events.

### `use(middleware)`
Register a middleware function.

### `unuse(middleware)`
Remove a middleware function.

## License

MIT
