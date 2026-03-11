import { detectFlakiness } from '../src/detector';
import { TestResult, TestCase } from '../src/types';

describe('detectFlakiness', () => {
  const createResult = (passed: number, failed: number, skipped: number, testCases: TestCase[]): TestResult => ({
    total: passed + failed + skipped,
    passed,
    failed,
    skipped,
    time: 1.0,
    testCases,
  });

  const createTestCase = (name: string, status: 'passed' | 'failed' | 'skipped'): TestCase => ({
    name,
    classname: 'Suite1',
    time: 0.1,
    failure: status === 'failed' ? 'Error' : undefined,
    skipped: status === 'skipped',
  });

  it('should detect flaky tests (failed -> passed)', () => {
    const run1 = createResult(0, 1, 0, [createTestCase('TestA', 'failed')]);
    const run2 = createResult(1, 0, 0, [createTestCase('TestA', 'passed')]);

    const report = detectFlakiness(run1, run2);

    expect(report.summary.totalFlaky).toBe(1);
    expect(report.flakyTests[0].name).toBe('TestA');
    expect(report.flakyTests[0].run1Status).toBe('failed');
    expect(report.flakyTests[0].run2Status).toBe('passed');
  });

  it('should detect flaky tests (passed -> failed)', () => {
    const run1 = createResult(1, 0, 0, [createTestCase('TestB', 'passed')]);
    const run2 = createResult(0, 1, 0, [createTestCase('TestB', 'failed')]);

    const report = detectFlakiness(run1, run2);

    expect(report.summary.totalFlaky).toBe(1);
    expect(report.flakyTests[0].name).toBe('TestB');
  });

  it('should detect consistent failures (failed -> failed)', () => {
    const run1 = createResult(0, 1, 0, [createTestCase('TestC', 'failed')]);
    const run2 = createResult(0, 1, 0, [createTestCase('TestC', 'failed')]);

    const report = detectFlakiness(run1, run2);

    expect(report.summary.totalFlaky).toBe(0);
  });

  it('should detect consistent success (passed -> passed)', () => {
    const run1 = createResult(1, 0, 0, [createTestCase('TestD', 'passed')]);
    const run2 = createResult(1, 0, 0, [createTestCase('TestD', 'passed')]);

    const report = detectFlakiness(run1, run2);

    expect(report.summary.totalFlaky).toBe(0);
  });

  it('should handle mixed results', () => {
    const run1 = createResult(1, 1, 0, [
      createTestCase('ConsistentPass', 'passed'),
      createTestCase('ConsistentFail', 'failed'),
      createTestCase('FlakyFailPass', 'failed'),
    ]);
    const run2 = createResult(2, 1, 0, [
      createTestCase('ConsistentPass', 'passed'),
      createTestCase('ConsistentFail', 'failed'),
      createTestCase('FlakyFailPass', 'passed'),
    ]);

    const report = detectFlakiness(run1, run2);

    expect(report.summary.totalFlaky).toBe(1);
    expect(report.flakyTests[0].name).toBe('FlakyFailPass');
  });
});
