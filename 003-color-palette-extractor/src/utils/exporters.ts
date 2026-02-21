import { Color } from './quantization';
import { rgbToHex } from './color';

export function exportToCss(colors: Color[]): string {
  return `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${rgbToHex(c.r, c.g, c.b)};`).join('\n')}\n}`;
}

export function exportToTailwind(colors: Color[]): string {
  const config = {
    theme: {
      extend: {
        colors: colors.reduce((acc, c, i) => {
          acc[`brand-${i + 1}`] = rgbToHex(c.r, c.g, c.b);
          return acc;
        }, {} as Record<string, string>)
      }
    }
  };
  return `// tailwind.config.js\nmodule.exports = ${JSON.stringify(config, null, 2)};`;
}

export function exportToJson(colors: Color[]): string {
  return JSON.stringify(colors.map(c => ({
    hex: rgbToHex(c.r, c.g, c.b),
    rgb: `rgb(${c.r}, ${c.g}, ${c.b})`
  })), null, 2);
}

export function exportToFigma(colors: Color[]): string {
  // Simple list of Hex codes for easy copy-paste into Figma or plugins
  return colors.map(c => rgbToHex(c.r, c.g, c.b)).join('\n');
}
