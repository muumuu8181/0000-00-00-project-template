import { checkCoverage } from '../src/logic';
import { CoverageSummary } from '../src/parser';

describe('checkCoverage', () => {
  const baseSummary: CoverageSummary = {
    lines: { total: 100, hit: 80, pct: 80 },
    functions: { total: 10, hit: 8, pct: 80 },
    branches: { total: 20, hit: 16, pct: 80 },
  };

  it('should pass if coverage meets threshold', () => {
    const result = checkCoverage(baseSummary, 80);
    expect(result.isSuccess).toBe(true);
    expect(result.current).toBe(80);
    expect(result.threshold).toBe(80);
    expect(result.delta).toBeUndefined();
  });

  it('should pass if coverage exceeds threshold', () => {
    const betterSummary = {
      ...baseSummary,
      lines: { ...baseSummary.lines, pct: 85 },
    };
    const result = checkCoverage(betterSummary, 80);
    expect(result.isSuccess).toBe(true);
    expect(result.current).toBe(85);
  });

  it('should fail if coverage is below threshold', () => {
    const worseSummary = {
      ...baseSummary,
      lines: { ...baseSummary.lines, pct: 75 },
    };
    const result = checkCoverage(worseSummary, 80);
    expect(result.isSuccess).toBe(false);
    expect(result.current).toBe(75);
  });

  it('should calculate positive delta correctly', () => {
    const betterSummary = {
      ...baseSummary,
      lines: { ...baseSummary.lines, pct: 85 },
    };
    const result = checkCoverage(betterSummary, 80, 80);
    expect(result.delta).toBe(5);
  });

  it('should calculate negative delta correctly', () => {
    const worseSummary = {
      ...baseSummary,
      lines: { ...baseSummary.lines, pct: 75 },
    };
    const result = checkCoverage(worseSummary, 80, 80);
    expect(result.delta).toBe(-5);
  });

  it('should calculate zero delta correctly', () => {
    const result = checkCoverage(baseSummary, 80, 80);
    expect(result.delta).toBe(0);
  });

  it('should handle floating point precision in delta', () => {
    const weirdSummary = {
      ...baseSummary,
      lines: { ...baseSummary.lines, pct: 80.1 },
    };
    const result = checkCoverage(weirdSummary, 80, 80.05);
    // 80.1 - 80.05 = 0.05
    expect(result.delta).toBe(0.05);
  });
});
