import { colord, extend } from "colord";
import namesPlugin from "colord/plugins/names";

extend([namesPlugin]);

export interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
  tailwind: string;
  name: string;
  originalInput: string;
  isValid: boolean;
}

export function parseColor(input: string): ColorInfo {
  const c = colord(input);
  const isValid = c.isValid();

  if (!isValid) {
    return {
      hex: "",
      rgb: "",
      hsl: "",
      tailwind: "",
      name: "",
      originalInput: input,
      isValid: false,
    };
  }

  const hex = c.toHex();
  const rgb = c.toRgbString();
  const hsl = c.toHslString();
  // Tailwind arbitrary value
  const tailwind = `bg-[${hex}]`;
  // Closest name
  const name = c.toName({ closest: true }) || hex;

  return {
    hex,
    rgb,
    hsl,
    tailwind,
    name,
    originalInput: input,
    isValid: true,
  };
}

export const isValidColor = (input: string) => colord(input).isValid();
