import chokidar from 'chokidar';
import { PathValidator } from './path-validator.js';

export type WatchCallback = (event: string, path: string) => void;

export class FileWatcher {
  private validator: PathValidator;
  // Use generic type or specific if available, inferred from usage
  private watchers: Map<string, ReturnType<typeof chokidar.watch>> = new Map();

  constructor(validator: PathValidator) {
    this.validator = validator;
  }

  watch(path: string, callback: WatchCallback): void {
    const safePath = this.validator.validate(path);

    if (this.watchers.has(safePath)) {
      return;
    }

    const watcher = chokidar.watch(safePath, {
      ignoreInitial: true,
      persistent: true,
    });

    watcher.on('all', (event, path) => {
      // chokidar 'all' event passes event name then path
      // normalize event names if needed, but chokidar events are: add, addDir, change, unlink, unlinkDir
      if (typeof path === 'string') {
        callback(event, path);
      }
    });

    watcher.on('error', (error) => {
      console.error(`Watcher error for ${safePath}:`, error);
    });

    this.watchers.set(safePath, watcher);
  }

  async stopWatching(path: string): Promise<void> {
    const safePath = this.validator.validate(path);
    const watcher = this.watchers.get(safePath);
    if (watcher) {
      await watcher.close();
      this.watchers.delete(safePath);
    }
  }

  async closeAll(): Promise<void> {
    for (const watcher of this.watchers.values()) {
      await watcher.close();
    }
    this.watchers.clear();
  }
}
