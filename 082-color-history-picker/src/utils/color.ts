import { colord, extend, Colord } from "colord";
import namesPlugin from "colord/plugins/names";
import a11yPlugin from "colord/plugins/a11y";

extend([namesPlugin, a11yPlugin]);

export interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  tailwind: string;
  name: string;
  isDark: boolean;
}

export function isValidColor(input: string): boolean {
  return colord(input).isValid();
}

export function parseColor(input: string): Colord | null {
  const c = colord(input);
  return c.isValid() ? c : null;
}

export function getTailwindColor(color: Colord): string {
  return `bg-[${color.toHex()}]`;
}

export function getColorInfo(input: string): ColorInfo | null {
  const c = colord(input);
  if (!c.isValid()) return null;

  return {
    hex: c.toHex(),
    rgb: c.toRgbString(),
    hsl: c.toHslString(),
    tailwind: getTailwindColor(c),
    name: c.toName({ closest: true }) || c.toHex(),
    isDark: c.isDark(),
  };
}
