import { create, all } from 'mathjs';

const math = create(all);

export type UnitCategory = 'Length' | 'Weight' | 'Temperature' | 'Area' | 'Volume' | 'Speed' | 'Data';

export const CATEGORIES: UnitCategory[] = [
  'Length',
  'Weight',
  'Temperature',
  'Area',
  'Volume',
  'Speed',
  'Data'
];

export const UNITS: Record<UnitCategory, string[]> = {
  Length: [
    'meter', 'kilometer', 'centimeter', 'millimeter', 'micrometer', 'nanometer', 'picometer', 'femtometer',
    'inch', 'foot', 'yard', 'mile', 'nautical mile',
    'angstrom', 'lightyear', 'parsec', 'astronomical unit',
    'link', 'rod', 'chain', 'furlong', 'fathom', 'hand', 'league'
  ],
  Weight: [
    'kilogram', 'gram', 'milligram', 'microgram',
    'ton', 'metric ton', 'pound', 'ounce', 'stone',
    'grain', 'dram', 'slug', 'long ton', 'short ton', 'hundredweight', 'stick'
  ],
  Temperature: ['degC', 'degF', 'kelvin', 'rankine'],
  Area: [
    'm2', 'cm2', 'mm2', 'km2',
    'hectare', 'acre',
    'sqin', 'sqft', 'sqyd', 'sqmi',
    'square rod', 'square mile', 'square yard', 'square foot', 'square inch'
  ],
  Volume: [
    'm3', 'cm3', 'mm3', 'liter', 'milliliter', 'centiliter', 'deciliter', 'hectoliter', 'kiloliter',
    'gallon', 'quart', 'pint', 'cup', 'fluidounce', 'tablespoon', 'teaspoon',
    'cubic meter', 'cubic centimeter', 'cubic millimeter',
    'cubic inch', 'cubic foot', 'cubic yard', 'cubic mile',
    'barrel', 'bushel', 'peck', 'cord', 'hogshead', 'gill', 'drop', 'minim'
  ],
  Speed: [
    'm/s', 'km/h', 'mph', 'knot', 'ft/s', 'in/s', 'lightspeed'
  ],
  Data: [
    'bit', 'byte',
    'kilobit', 'kilobyte', 'kibibit', 'kibibyte',
    'megabit', 'megabyte', 'mebibit', 'mebibyte',
    'gigabit', 'gigabyte', 'gibibit', 'gibibyte',
    'terabit', 'terabyte', 'tebibit', 'tebibyte',
    'petabit', 'petabyte', 'pebibit', 'pebibyte',
    'exabit', 'exabyte', 'exbibit', 'exbibyte',
    'zettabit', 'zettabyte', 'zebibit', 'zebibyte',
    'yottabit', 'yottabyte', 'yobibit', 'yobibyte'
  ]
};

export function convert(value: number, fromUnit: string, toUnit: string): number {
  if (isNaN(value)) return 0;

  try {
    const result = math.evaluate(`${value} ${fromUnit} to ${toUnit}`);
    if (typeof result === 'object' && 'toNumber' in result) {
        return result.toNumber(toUnit);
    }
    return Number(result);
  } catch (error) {
    console.error(`Conversion error: ${value} ${fromUnit} -> ${toUnit}`, error);
    return 0;
  }
}

export function getFormula(fromUnit: string, toUnit: string): string {
    if (fromUnit === toUnit) return `1 ${fromUnit} = 1 ${toUnit}`;

    try {
        const singleUnit = math.evaluate(`1 ${fromUnit} to ${toUnit}`);
        const factor = typeof singleUnit === 'object' && 'toNumber' in singleUnit ? singleUnit.toNumber(toUnit) : Number(singleUnit);

        if (fromUnit === 'degC' && toUnit === 'degF') return `(°C × 9/5) + 32 = °F`;
        if (fromUnit === 'degF' && toUnit === 'degC') return `(°F − 32) × 5/9 = °C`;
        if (fromUnit === 'kelvin' && toUnit === 'degC') return `K − 273.15 = °C`;
        if (fromUnit === 'degC' && toUnit === 'kelvin') return `°C + 273.15 = K`;

        return `1 ${fromUnit} ≈ ${parseFloat(factor.toPrecision(6))} ${toUnit}`;
    } catch {
        return '';
    }
}
