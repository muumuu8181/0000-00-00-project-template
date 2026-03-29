/**
 * Handles the injection of CSS styles to create a dark mode effect.
 */
export class StyleInjector {
  private static readonly STYLE_ID = 'css-dark-mode-injector-style';

  /**
   * Enables the dark mode by injecting a style tag.
   */
  static enable(): void {
    if (document.getElementById(this.STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = this.STYLE_ID;

    // Heuristic: Invert the entire page, then re-invert media to preserve colors.
    // We also set a white background on HTML to ensure the inversion results in a dark background
    // (otherwise transparent backgrounds might stay transparent or be unpredictable).
    style.textContent = `
      html {
        filter: invert(1) hue-rotate(180deg) !important;
        background-color: white !important;
        transition: filter 0.3s ease !important;
      }

      /* Revert inversion for media and other elements that should preserve color */
      img, video, iframe, canvas, svg, :fullscreen {
        filter: invert(1) hue-rotate(180deg) !important;
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Disables the dark mode by removing the injected style tag.
   */
  static disable(): void {
    const style = document.getElementById(this.STYLE_ID);
    if (style) {
      style.remove();
    }
  }

  /**
   * Checks if the dark mode style is currently injected.
   * @returns True if enabled.
   */
  static isEnabled(): boolean {
    return !!document.getElementById(this.STYLE_ID);
  }
}
