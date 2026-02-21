import { TestResult, FlakyReport, FlakyTest, TestCase } from './types';

export function detectFlakiness(run1: TestResult, run2: TestResult): FlakyReport {
  const flakyTests: FlakyTest[] = [];

  // Create a map of run2 results for quick lookup
  const run2Map = new Map<string, TestCase>();
  run2.testCases.forEach((tc) => {
    // Unique identifier for a test case: classname + name
    const key = `${tc.classname}::${tc.name}`;
    run2Map.set(key, tc);
  });

  // Iterate through run1 results
  run1.testCases.forEach((tc1) => {
    const key = `${tc1.classname}::${tc1.name}`;
    const tc2 = run2Map.get(key);

    if (!tc2) {
      // Test missing in run2? Should not happen if same suite runs.
      // Ignoring for now or treat as indeterminate.
      return;
    }

    const status1 = tc1.failure ? 'failed' : (tc1.skipped ? 'skipped' : 'passed');
    const status2 = tc2.failure ? 'failed' : (tc2.skipped ? 'skipped' : 'passed');

    // Flakiness Definition:
    // 1. Failed -> Passed (Classic flake)
    // 2. Passed -> Failed (Also flake, though less common in retry-on-fail scenarios unless full suite re-run)
    // 3. Failed -> Failed (Consistent failure)
    // 4. Passed -> Passed (Consistent success)

    if (status1 !== status2) {
      flakyTests.push({
        name: tc1.name,
        classname: tc1.classname,
        run1Status: status1,
        run2Status: status2,
      });
    }
  });

  return {
    flakyTests,
    summary: {
      totalFlaky: flakyTests.length,
      totalTests: run1.total,
    },
  };
}
