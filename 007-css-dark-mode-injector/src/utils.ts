/**
 * Checks if the user prefers dark mode via system settings.
 * @returns True if the user prefers dark mode.
 */
export function isSystemDarkMode(): boolean {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}
