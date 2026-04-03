import { describe, it, expect } from 'vitest';
import { evaluateFormula, colIndexToLabel, labelToColIndex } from '../../../../../CREATE/web/app/src/utils/spreadsheet';

describe('Spreadsheet Logic', () => {
  it('converts column indices to labels', () => {
    expect(colIndexToLabel(0)).toBe('A');
    expect(colIndexToLabel(1)).toBe('B');
    expect(colIndexToLabel(25)).toBe('Z');
    expect(colIndexToLabel(26)).toBe('AA');
    expect(colIndexToLabel(27)).toBe('AB');
  });

  it('converts labels to column indices', () => {
    expect(labelToColIndex('A')).toBe(0);
    expect(labelToColIndex('B')).toBe(1);
    expect(labelToColIndex('Z')).toBe(25);
    expect(labelToColIndex('AA')).toBe(26);
    expect(labelToColIndex('AB')).toBe(27);
  });

  it('evaluates basic math', () => {
    expect(evaluateFormula('=1+1', {})).toBe(2);
    expect(evaluateFormula('=10*2', {})).toBe(20);
  });

  it('evaluates cell references', () => {
    const data: any = {
      'A1': { value: 10, formula: '' },
      'A2': { value: 20, formula: '' }
    };
    expect(evaluateFormula('=A1+A2', data)).toBe(30);
  });

  it('evaluates ranges with SUM', () => {
    const data: any = {
      'A1': { value: 10, formula: '' },
      'A2': { value: 20, formula: '' },
      'B1': { value: 30, formula: '' },
      'B2': { value: 40, formula: '' }
    };
    // SUM([10, 20, 30, 40])
    expect(evaluateFormula('=SUM(A1:B2)', data)).toBe(100);
  });
});
