import { Interceptor, InterceptorManager } from './types';

/**
 * Implementation of the InterceptorManager interface.
 * @template V The type of value being intercepted.
 */
export class InterceptorManagerImpl<V> implements InterceptorManager<V> {
  private handlers: Array<Interceptor<V> | null> = [];

  /**
   * Adds an interceptor.
   * @param onFulfilled Function called on fulfillment.
   * @param onRejected Function called on rejection.
   * @returns The ID of the interceptor.
   */
  use(onFulfilled?: (value: V) => V | Promise<V>, onRejected?: (error: any) => any): number {
    this.handlers.push({
      onFulfilled,
      onRejected,
    });
    return this.handlers.length - 1;
  }

  /**
   * Ejects an interceptor.
   * @param id The ID of the interceptor.
   */
  eject(id: number): void {
    if (this.handlers[id]) {
      this.handlers[id] = null;
    }
  }

  /**
   * Iterates over all active interceptors.
   * @param fn The callback function.
   */
  forEach(fn: (interceptor: Interceptor<V>) => void): void {
    this.handlers.forEach((h) => {
      if (h !== null) {
        fn(h);
      }
    });
  }
}
