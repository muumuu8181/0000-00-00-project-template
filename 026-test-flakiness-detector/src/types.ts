export interface TestCase {
  name: string;
  classname: string;
  time: number;
  failure?: string;
  skipped?: boolean;
}

export interface TestResult {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  time: number;
  testCases: TestCase[];
}

export type TestStatus = 'passed' | 'failed' | 'skipped';

export interface FlakyTest {
  name: string;
  classname: string;
  run1Status: TestStatus;
  run2Status: TestStatus;
}

export interface FlakyReport {
  flakyTests: FlakyTest[];
  summary: {
    totalFlaky: number;
    totalTests: number;
  };
}
