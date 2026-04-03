import * as formulajs from 'formulajs';

export type CellValue = string | number | boolean | null;

export interface Cell {
  value: CellValue;
  formula: string;
}

export type SheetData = Record<string, Cell>;

/**
 * Converts a column index (0-based) to a column label (A, B, ..., AA, AB...).
 */
export const colIndexToLabel = (index: number): string => {
  let label = '';
  let i = index;
  while (i >= 0) {
    label = String.fromCharCode((i % 26) + 65) + label;
    i = Math.floor(i / 26) - 1;
  }
  return label;
};

/**
 * Converts a column label (A, B...) to a 0-based index.
 */
export const labelToColIndex = (label: string): number => {
  let index = 0;
  for (let i = 0; i < label.length; i++) {
    index = index * 26 + (label.charCodeAt(i) - 64);
  }
  return index - 1;
};

/**
 * Extracts cell ID (e.g., "A1") into { row: 0, col: 0 } (0-based).
 */
export const parseCellId = (cellId: string): { row: number; col: number } | null => {
  const match = cellId.match(/^([A-Z]+)([0-9]+)$/);
  if (!match) return null;
  const colLabel = match[1];
  const rowLabel = match[2];
  return {
    col: labelToColIndex(colLabel),
    row: parseInt(rowLabel, 10) - 1,
  };
};

/**
 * Generates cell ID from row and col indices (0-based).
 */
export const getCellId = (row: number, col: number): string => {
  return `${colIndexToLabel(col)}${row + 1}`;
};

/**
 * Evaluates a formula string using the provided sheet data.
 */
export const evaluateFormula = (formula: string, data: SheetData): CellValue => {
  if (!formula.startsWith('=')) {
    // Attempt to convert to number if possible
    const num = Number(formula);
    return isNaN(num) || formula === '' ? formula : num;
  }

  const expression = formula.substring(1).toUpperCase();

  try {
    // 1. Resolve Ranges (e.g., A1:B2) -> Replace with array of values or list of values
    // formulajs expects arguments. SUM(A1:B2) -> SUM(1, 2, 3, 4) or SUM([1, 2, 3, 4])
    // We will replace A1:B2 with an array string representation if possible, or handle specific function logic.
    // Simpler approach: Replace range with comma separated values?
    // However, some functions like VLOOKUP need a range matrix.
    // For this simple implementation, we will treat ranges as flat lists for aggregation functions,
    // which covers SUM, AVERAGE, MAX, MIN.
    // Complex ranges for VLOOKUP are harder without a full parser.

    // We'll use a regex to find ranges and expand them.
    const expandedExpression = expression.replace(/([A-Z]+[0-9]+):([A-Z]+[0-9]+)/g, (match, start, end) => {
      const startCoord = parseCellId(start);
      const endCoord = parseCellId(end);
      if (!startCoord || !endCoord) return match;

      const minRow = Math.min(startCoord.row, endCoord.row);
      const maxRow = Math.max(startCoord.row, endCoord.row);
      const minCol = Math.min(startCoord.col, endCoord.col);
      const maxCol = Math.max(startCoord.col, endCoord.col);

      const values: any[] = [];
      for (let r = minRow; r <= maxRow; r++) {
        for (let c = minCol; c <= maxCol; c++) {
          const id = getCellId(r, c);
          const cell = data[id];
          let val = cell ? cell.value : null;
          // if val is string number, convert
           if (typeof val === 'string' && !isNaN(Number(val)) && val !== '') {
             val = Number(val);
           }
          values.push(val);
        }
      }
      // Return JSON string of array. NOTE: formulajs might not parse JSON string directly in expression.
      // We might need to keep it as arguments.
      // But we are doing string replacement.
      // If the function is SUM(A1:B2), and we replace A1:B2 with [1,2,3,4], then SUM([1,2,3,4]) works.
      return JSON.stringify(values);
    });

    // 2. Resolve Cell References (e.g., A1)
    const finalExpression = expandedExpression.replace(/[A-Z]+[0-9]+/g, (match) => {
       // Check if it looks like a cell ID
       if (parseCellId(match)) {
         const cell = data[match];
         let val = cell ? cell.value : 0; // Default to 0 for empty cells in math
         if (val === null) val = 0;

         if (typeof val === 'string') {
             // Wrap strings in quotes
             if (!isNaN(Number(val)) && val !== '') {
                 return val;
             }
             return `"${val}"`;
         }
         return String(val);
       }
       return match;
    });

    // 3. Execute
    // We need to execute the formula. formulajs exports functions.
    // We can use Function constructor or simple mapping.
    // To support "SUM(...)", we need to expose formulajs functions to the scope.

    // Create a context with formulajs functions
    const funcNames = Object.keys(formulajs).filter(key => key !== 'default');
    const funcValues = funcNames.map(key => (formulajs as any)[key]);

    // Simple eval is dangerous but standard for these playground apps.
    // We'll use a Function constructor.
    const fn = new Function(...funcNames, `return ${finalExpression}`);
    return fn(...funcValues);

  } catch (error) {
    console.error('Formula error:', error);
    return '#ERROR';
  }
};
