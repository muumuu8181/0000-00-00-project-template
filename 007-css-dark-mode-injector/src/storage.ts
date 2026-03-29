/**
 * Handles persistence of dark mode preferences per domain.
 */
export class PreferenceStorage {
  private static readonly KEY_PREFIX = 'css-dark-mode-injector:';

  /**
   * Checks if dark mode is enabled for the given domain.
   * @param domain The domain to check (e.g., window.location.hostname).
   * @returns True if enabled, false otherwise.
   */
  static isEnabled(domain: string): boolean {
    try {
      const key = this.getKey(domain);
      const value = localStorage.getItem(key);
      return value === 'true';
    } catch (error) {
      console.error('Failed to access localStorage:', error);
      return false;
    }
  }

  /**
   * Sets the dark mode preference for the given domain.
   * @param domain The domain to set.
   * @param enabled Whether dark mode should be enabled.
   */
  static setEnabled(domain: string, enabled: boolean): void {
    try {
      const key = this.getKey(domain);
      if (enabled) {
        localStorage.setItem(key, 'true');
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
      console.error('Failed to access localStorage:', error);
    }
  }

  private static getKey(domain: string): string {
    return `${this.KEY_PREFIX}${domain}`;
  }
}
