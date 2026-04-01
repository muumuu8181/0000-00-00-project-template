import { calculateSize, determineLabel } from '../src/labeler';
import { FileChange, LabelThresholds } from '../src/types';

describe('calculateSize', () => {
  const files: FileChange[] = [
    { filename: 'src/a.ts', additions: 10, deletions: 5, status: 'modified' },
    { filename: 'src/b.ts', additions: 20, deletions: 0, status: 'added' },
    { filename: 'generated/c.ts', additions: 100, deletions: 0, status: 'added' },
  ];

  test('calculates total size correctly', () => {
    // 15 + 20 + 100 = 135
    expect(calculateSize(files, [])).toBe(135);
  });

  test('ignores specified files', () => {
    // 15 + 20 = 35
    expect(calculateSize(files, ['generated/**'])).toBe(35);
  });

  test('returns 0 if all ignored', () => {
    expect(calculateSize(files, ['**/*'])).toBe(0);
  });
});

describe('determineLabel', () => {
  const thresholds: LabelThresholds = {
    XS: 10,
    S: 20,
    M: 30,
    L: 40,
  };

  test('returns XS for small size', () => {
    expect(determineLabel(5, thresholds)).toBe('XS');
    expect(determineLabel(10, thresholds)).toBe('XS');
  });

  test('returns S for medium size', () => {
    expect(determineLabel(11, thresholds)).toBe('S');
    expect(determineLabel(20, thresholds)).toBe('S');
  });

  test('returns M', () => {
    expect(determineLabel(21, thresholds)).toBe('M');
    expect(determineLabel(30, thresholds)).toBe('M');
  });

  test('returns L', () => {
    expect(determineLabel(31, thresholds)).toBe('L');
    expect(determineLabel(40, thresholds)).toBe('L');
  });

  test('returns XL for large size', () => {
    expect(determineLabel(41, thresholds)).toBe('XL');
  });
});
