import { PreferenceStorage } from './storage';
import { StyleInjector } from './injector';

/**
 * Orchestrates the dark mode injection and persistence.
 */
export class DarkModeManager {
  private readonly domain: string;

  /**
   * Creates a new DarkModeManager.
   * @param domain The domain to manage (defaults to window.location.hostname).
   */
  constructor(domain: string = window.location.hostname) {
    this.domain = domain;
  }

  /**
   * Initializes the dark mode based on stored preference.
   * Call this on page load.
   */
  init(): void {
    if (PreferenceStorage.isEnabled(this.domain)) {
      StyleInjector.enable();
    }
  }

  /**
   * Toggles the dark mode state and persists the preference.
   */
  toggle(): void {
    if (StyleInjector.isEnabled()) {
      StyleInjector.disable();
      PreferenceStorage.setEnabled(this.domain, false);
    } else {
      StyleInjector.enable();
      PreferenceStorage.setEnabled(this.domain, true);
    }
  }

  /**
   * Checks if dark mode is currently active.
   * @returns True if enabled.
   */
  isEnabled(): boolean {
    return StyleInjector.isEnabled();
  }
}
