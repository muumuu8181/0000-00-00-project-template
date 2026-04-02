import { describe, it, expect, vi } from 'vitest';
import { InterceptorManagerImpl } from '../src/interceptor';

describe('InterceptorManager', () => {
  it('should add interceptors', () => {
    const manager = new InterceptorManagerImpl<any>();
    const id = manager.use(() => {});
    expect(id).toBe(0);
  });

  it('should iterate over interceptors', () => {
    const manager = new InterceptorManagerImpl<any>();
    const fn1 = vi.fn();
    const fn2 = vi.fn();

    manager.use(fn1);
    manager.use(fn2);

    const called: any[] = [];
    manager.forEach((h) => {
        if (h.onFulfilled) called.push(h.onFulfilled);
    });

    expect(called).toHaveLength(2);
    expect(called[0]).toBe(fn1);
    expect(called[1]).toBe(fn2);
  });

  it('should eject interceptors', () => {
    const manager = new InterceptorManagerImpl<any>();
    const fn1 = vi.fn();
    const fn2 = vi.fn();

    const id1 = manager.use(fn1);
    manager.use(fn2);

    manager.eject(id1);

    const called: any[] = [];
    manager.forEach((h) => {
         if (h.onFulfilled) called.push(h.onFulfilled);
    });

    expect(called).toHaveLength(1);
    expect(called[0]).toBe(fn2);
  });
});
