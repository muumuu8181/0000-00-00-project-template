import { calculateShannonEntropy } from '../src/entropy';

describe('calculateShannonEntropy', () => {
  it('should return 0 for empty string', () => {
    expect(calculateShannonEntropy('')).toBe(0);
  });

  it('should return 0 for string with single repeating character', () => {
    expect(calculateShannonEntropy('aaaaa')).toBe(0);
  });

  it('should calculate entropy for simple string', () => {
    // "ab" -> P(a)=0.5, P(b)=0.5 -> - (0.5*-1 + 0.5*-1) = 1
    expect(calculateShannonEntropy('ab')).toBeCloseTo(1, 5);
  });

  it('should return higher entropy for random string', () => {
    const lowEntropy = calculateShannonEntropy('password123');
    const highEntropy = calculateShannonEntropy('e6Z8x$P9@q1w');
    expect(highEntropy).toBeGreaterThan(lowEntropy);
  });

  it('should be case sensitive', () => {
    // "Aa" -> P(A)=0.5, P(a)=0.5 -> entropy 1
    // "aa" -> entropy 0
    expect(calculateShannonEntropy('Aa')).toBeGreaterThan(calculateShannonEntropy('aa'));
  });
});
