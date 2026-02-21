import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StyleInjector } from '../src/injector';

describe('StyleInjector', () => {
  beforeEach(() => {
    // Clear styles
    document.head.innerHTML = '';
  });

  afterEach(() => {
    StyleInjector.disable();
  });

  it('should inject style tag into head', () => {
    StyleInjector.enable();
    const style = document.getElementById('css-dark-mode-injector-style');
    expect(style).toBeTruthy();
    expect(style?.tagName).toBe('STYLE');
    expect(style?.textContent).toContain('filter: invert(1)');
  });

  it('should remove style tag on disable', () => {
    StyleInjector.enable();
    expect(document.getElementById('css-dark-mode-injector-style')).toBeTruthy();

    StyleInjector.disable();
    expect(document.getElementById('css-dark-mode-injector-style')).toBeNull();
  });

  it('should not add multiple style tags if already enabled', () => {
    StyleInjector.enable();
    StyleInjector.enable();

    const styles = document.querySelectorAll('#css-dark-mode-injector-style');
    expect(styles.length).toBe(1);
  });

  it('should correctly report isEnabled state', () => {
    expect(StyleInjector.isEnabled()).toBe(false);
    StyleInjector.enable();
    expect(StyleInjector.isEnabled()).toBe(true);
    StyleInjector.disable();
    expect(StyleInjector.isEnabled()).toBe(false);
  });
});
