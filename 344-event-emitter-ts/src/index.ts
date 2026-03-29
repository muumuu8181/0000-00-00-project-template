export type EventMap = Record<string | symbol, any[]>;

export type Listener<T extends any[]> = (...args: T) => void | Promise<void>;

export type WildcardListener<M extends EventMap> = <K extends keyof M>(
  event: K,
  ...args: M[K]
) => void | Promise<void>;

export type Middleware<M extends EventMap> = <K extends keyof M>(
  event: K,
  args: M[K],
  next: (...args: M[K]) => Promise<void>,
) => void | Promise<void>;

export class EventEmitter<M extends EventMap> {
  private listeners: Map<keyof M, Set<Listener<any>>> = new Map();
  private wildcardListeners: Set<WildcardListener<M>> = new Set();
  private middlewares: Set<Middleware<M>> = new Set();

  /**
   * Subscribe to an event with a listener.
   * @param event The event name.
   * @param listener The callback function.
   * @returns The EventEmitter instance for chaining.
   */
  on<K extends keyof M>(event: K, listener: Listener<M[K]>): this {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return this;
  }

  /**
   * Subscribe to all events (wildcard).
   * @param listener The callback function receiving event name and args.
   * @returns The EventEmitter instance for chaining.
   */
  onWildcard(listener: WildcardListener<M>): this {
    this.wildcardListeners.add(listener);
    return this;
  }

  /**
   * Unsubscribe a listener from an event.
   * @param event The event name.
   * @param listener The callback function to remove.
   * @returns The EventEmitter instance for chaining.
   */
  off<K extends keyof M>(event: K, listener: Listener<M[K]>): this {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(listener);
      if (listeners.size === 0) {
        this.listeners.delete(event);
      }
    }
    return this;
  }

  /**
   * Unsubscribe a wildcard listener.
   * @param listener The wildcard listener to remove.
   * @returns The EventEmitter instance for chaining.
   */
  offWildcard(listener: WildcardListener<M>): this {
    this.wildcardListeners.delete(listener);
    return this;
  }

  /**
   * Subscribe to an event once. The listener is removed after the first execution.
   * @param event The event name.
   * @param listener The callback function.
   * @returns The EventEmitter instance for chaining.
   */
  once<K extends keyof M>(event: K, listener: Listener<M[K]>): this {
    const wrapper: Listener<M[K]> = async (...args) => {
      this.off(event, wrapper);
      await listener(...args);
    };
    return this.on(event, wrapper);
  }

  /**
   * Subscribe to a wildcard event once.
   * @param listener The wildcard listener.
   * @returns The EventEmitter instance for chaining.
   */
  onceWildcard(listener: WildcardListener<M>): this {
    const wrapper: WildcardListener<M> = async (event, ...args) => {
      this.offWildcard(wrapper);
      await listener(event, ...args);
    };
    return this.onWildcard(wrapper);
  }

  /**
   * Register a middleware function.
   * @param middleware The middleware function.
   * @returns The EventEmitter instance for chaining.
   */
  use(middleware: Middleware<M>): this {
    this.middlewares.add(middleware);
    return this;
  }

  /**
   * Remove a middleware function.
   * @param middleware The middleware function to remove.
   * @returns The EventEmitter instance for chaining.
   */
  unuse(middleware: Middleware<M>): this {
    this.middlewares.delete(middleware);
    return this;
  }

  /**
   * Emit an event. Resolves when all middlewares and listeners have completed.
   * @param event The event name.
   * @param args The arguments to pass to listeners.
   * @returns A Promise that resolves when all handlers are done.
   */
  async emit<K extends keyof M>(event: K, ...args: M[K]): Promise<void> {
    const runListeners = async (finalArgs: M[K]) => {
      const listenerPromises: Promise<void>[] = [];

      // Wildcard listeners
      for (const wcListener of this.wildcardListeners) {
        try {
          listenerPromises.push(Promise.resolve(wcListener(event, ...finalArgs)));
        } catch (e) {
          listenerPromises.push(Promise.reject(e));
        }
      }

      // Specific listeners
      const specificListeners = this.listeners.get(event);
      if (specificListeners) {
        // Copy to avoid issues if listeners are added/removed during emit
        for (const listener of Array.from(specificListeners)) {
          try {
            listenerPromises.push(Promise.resolve(listener(...finalArgs)));
          } catch (e) {
            listenerPromises.push(Promise.reject(e));
          }
        }
      }

      await Promise.all(listenerPromises);
    };

    const middlewareArray = Array.from(this.middlewares);

    // Recursive dispatch for middleware
    const dispatch = async (index: number, currentArgs: M[K]): Promise<void> => {
      if (index >= middlewareArray.length) {
        return runListeners(currentArgs);
      }

      const middleware = middlewareArray[index];

      // We pass 'next' which executes the rest of the chain
      // If middleware doesn't call next, the chain stops (and listeners don't run)
      await middleware(event, currentArgs, async (...nextArgs: M[K]) => {
        // If nextArgs are provided, use them, otherwise use currentArgs
        // But the type signature enforces args to be passed.
        // Wait, if next() is called with no args, it might be an issue if M[K] is not empty.
        // My type definition `next: (...args: M[K]) => Promise<void>` implies args are required if M[K] has them.

        // Actually, to make it flexible, usually middlewares modify args or keep them.
        // If I enforce passing args every time, it's safer for type checking.
        await dispatch(index + 1, nextArgs);
      });
    };

    return dispatch(0, args);
  }
}
