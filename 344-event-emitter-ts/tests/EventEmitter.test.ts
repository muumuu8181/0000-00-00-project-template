import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from '../src/index';

interface TestEvents {
  'user:login': [userId: string, timestamp: number];
  'user:logout': [userId: string];
  'data:update': [data: Record<string, any>];
  'empty': [];
}

describe('EventEmitter', () => {
  it('should subscribe and emit events synchronously', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const listener = vi.fn();

    emitter.on('user:login', listener);
    await emitter.emit('user:login', 'user123', 1234567890);

    expect(listener).toHaveBeenCalledWith('user123', 1234567890);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple listeners for the same event', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const listener1 = vi.fn();
    const listener2 = vi.fn();

    emitter.on('user:logout', listener1);
    emitter.on('user:logout', listener2);

    await emitter.emit('user:logout', 'user123');

    expect(listener1).toHaveBeenCalledWith('user123');
    expect(listener2).toHaveBeenCalledWith('user123');
  });

  it('should unsubscribe listeners correctly', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const listener = vi.fn();

    emitter.on('user:login', listener);
    emitter.off('user:login', listener);

    await emitter.emit('user:login', 'user123', 1234567890);

    expect(listener).not.toHaveBeenCalled();
  });

  it('should handle once listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const listener = vi.fn();

    emitter.once('user:login', listener);

    await emitter.emit('user:login', 'user1', 100);
    await emitter.emit('user:login', 'user1', 200);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith('user1', 100);
  });

  it('should handle async listeners and await them', async () => {
    const emitter = new EventEmitter<TestEvents>();
    let executed = false;
    const listener = async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      executed = true;
    };

    emitter.on('empty', listener);

    await emitter.emit('empty');
    expect(executed).toBe(true);
  });

  it('should support wildcard listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const wcListener = vi.fn();

    emitter.onWildcard(wcListener);

    await emitter.emit('user:login', 'u1', 1);
    await emitter.emit('user:logout', 'u1');

    expect(wcListener).toHaveBeenCalledTimes(2);
    expect(wcListener).toHaveBeenNthCalledWith(1, 'user:login', 'u1', 1);
    expect(wcListener).toHaveBeenNthCalledWith(2, 'user:logout', 'u1');
  });

  it('should unsubscribe wildcard listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const wcListener = vi.fn();

    emitter.onWildcard(wcListener);
    emitter.offWildcard(wcListener);

    await emitter.emit('user:login', 'u1', 1);

    expect(wcListener).not.toHaveBeenCalled();
  });

  it('should support middleware modifying arguments', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const listener = vi.fn();

    emitter.on('user:login', listener);

    // Middleware to intercept user:login and modify userId
    emitter.use(async (event, args, next) => {
      if (event === 'user:login') {
         // We know args is [string, number] here technically, but TS needs help
         const [userId, timestamp] = args as unknown as [string, number];
         await next('modified_' + userId, timestamp);
      } else {
         await next(...args);
      }
    });

    await emitter.emit('user:login', 'original', 1);

    expect(listener).toHaveBeenCalledWith('modified_original', 1);
  });

  it('should execute middleware in order', async () => {
    const emitter = new EventEmitter<TestEvents>();
    const order: string[] = [];

    emitter.use(async (event, args, next) => {
      order.push('mw1 start');
      await next(...args);
      order.push('mw1 end');
    });

    emitter.use(async (event, args, next) => {
      order.push('mw2 start');
      await next(...args);
      order.push('mw2 end');
    });

    emitter.on('empty', () => {
      order.push('listener');
    });

    await emitter.emit('empty');

    expect(order).toEqual([
      'mw1 start',
      'mw2 start',
      'listener',
      'mw2 end',
      'mw1 end'
    ]);
  });

  it('should handle errors in listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    emitter.on('empty', () => {
      throw new Error('Listener error');
    });

    await expect(emitter.emit('empty')).rejects.toThrow('Listener error');
  });

  it('should handle errors in async listeners', async () => {
    const emitter = new EventEmitter<TestEvents>();
    emitter.on('empty', async () => {
        throw new Error('Async error');
    });

    await expect(emitter.emit('empty')).rejects.toThrow('Async error');
  });

  it('should handle errors in middleware', async () => {
    const emitter = new EventEmitter<TestEvents>();
    emitter.use(async () => {
      throw new Error('Middleware error');
    });

    await expect(emitter.emit('empty')).rejects.toThrow('Middleware error');
  });
});
