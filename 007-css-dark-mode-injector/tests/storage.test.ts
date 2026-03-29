import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PreferenceStorage } from '../src/storage';

describe('PreferenceStorage', () => {
  beforeEach(() => {
    // Mock localStorage methods
    vi.spyOn(Storage.prototype, 'getItem');
    vi.spyOn(Storage.prototype, 'setItem');
    vi.spyOn(Storage.prototype, 'removeItem');
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should store enabled state for a specific domain', () => {
    PreferenceStorage.setEnabled('example.com', true);
    expect(localStorage.getItem('css-dark-mode-injector:example.com')).toBe('true');
    expect(PreferenceStorage.isEnabled('example.com')).toBe(true);
  });

  it('should allow disabling after enabling', () => {
    PreferenceStorage.setEnabled('example.com', true);
    expect(PreferenceStorage.isEnabled('example.com')).toBe(true);

    PreferenceStorage.setEnabled('example.com', false);
    expect(localStorage.getItem('css-dark-mode-injector:example.com')).toBeNull();
    expect(PreferenceStorage.isEnabled('example.com')).toBe(false);
  });

  it('should handle localStorage read errors gracefully', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Access denied');
    });

    expect(PreferenceStorage.isEnabled('example.com')).toBe(false);
    expect(errorSpy).toHaveBeenCalled();
  });

  it('should handle localStorage write errors gracefully', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Access denied');
    });

    PreferenceStorage.setEnabled('example.com', true);
    expect(errorSpy).toHaveBeenCalled();
  });
});
