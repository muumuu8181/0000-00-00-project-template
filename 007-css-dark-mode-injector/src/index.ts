import { DarkModeManager } from './manager';

declare global {
  interface Window {
    darkModeManager: DarkModeManager;
  }
}

const manager = new DarkModeManager();

// Expose to window for debugging/demo purposes
window.darkModeManager = manager;

// Initialize on load
// We use DOMContentLoaded or just run it immediately if defer is used.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    manager.init();
  });
} else {
  manager.init();
}

// eslint-disable-next-line no-console
console.log('CSS Dark Mode Injector Loaded');
