import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DarkModeManager } from '../src/manager';
import { StyleInjector } from '../src/injector';
import { PreferenceStorage } from '../src/storage';

describe('DarkModeManager', () => {
  beforeEach(() => {
    // Reset state
    localStorage.clear();
    document.head.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    StyleInjector.disable();
  });

  it('should initialize based on stored preference (enabled)', () => {
    PreferenceStorage.setEnabled('example.com', true);

    const manager = new DarkModeManager('example.com');
    manager.init();

    expect(StyleInjector.isEnabled()).toBe(true);
  });

  it('should initialize based on stored preference (disabled)', () => {
    // Default is disabled
    const manager = new DarkModeManager('example.com');
    manager.init();

    expect(StyleInjector.isEnabled()).toBe(false);
  });

  it('should toggle state and update storage', () => {
    const manager = new DarkModeManager('example.com');

    // Default: disabled
    expect(StyleInjector.isEnabled()).toBe(false);

    // Toggle on
    manager.toggle();
    expect(StyleInjector.isEnabled()).toBe(true);
    expect(PreferenceStorage.isEnabled('example.com')).toBe(true);

    // Toggle off
    manager.toggle();
    expect(StyleInjector.isEnabled()).toBe(false);
    expect(PreferenceStorage.isEnabled('example.com')).toBe(false);
  });

  it('should report isEnabled correctly', () => {
    const manager = new DarkModeManager('example.com');
    expect(manager.isEnabled()).toBe(false);

    manager.toggle();
    expect(manager.isEnabled()).toBe(true);
  });
});
