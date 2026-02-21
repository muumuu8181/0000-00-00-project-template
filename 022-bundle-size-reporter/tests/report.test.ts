import { generateReport } from '../src/report';
import { ComparisonResult } from '../src/types';

describe('generateReport', () => {
  const results: ComparisonResult[] = [
    { assetName: 'main.js', baseSize: 100, currentSize: 120, diff: 20, diffPercentage: 20, isNew: false, isDeleted: false },
    { assetName: 'vendor.js', baseSize: 200, currentSize: 200, diff: 0, diffPercentage: 0, isNew: false, isDeleted: false },
    { assetName: 'new.js', baseSize: 0, currentSize: 50, diff: 50, diffPercentage: 100, isNew: true, isDeleted: false },
    { assetName: 'deleted.js', baseSize: 50, currentSize: 0, diff: -50, diffPercentage: -100, isNew: false, isDeleted: true },
  ];

  test('generates markdown report', () => {
    const report = generateReport(results);
    expect(report).toContain('Bundle Size Report');
    expect(report).toContain('Total Size');
    expect(report).toContain('Detailed Breakdown');
    expect(report).toContain('main.js');
    expect(report).toContain('vendor.js');
    expect(report).toContain('new.js');
    expect(report).toContain('deleted.js');
  });

  test('includes failure status if threshold exceeded', () => {
    const report = generateReport(results, { thresholdBytes: 10 }); // Total diff is 20 + 0 + 50 - 50 = 20
    expect(report).toContain('❌ Fail');
  });

  test('includes pass status if threshold met', () => {
    const report = generateReport(results, { thresholdBytes: 100 });
    expect(report).toContain('✅ Pass');
  });
});
