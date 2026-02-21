import fs from 'fs';
import { parseStringPromise } from 'xml2js';
import { TestResult, TestCase } from './types';

// Loose typing for XML structure since it can vary
interface XmlElement {
  $: { [key: string]: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export async function parseJUnitXML(filePath: string): Promise<TestResult> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Report file not found: ${filePath}`);
  }

  const xml = fs.readFileSync(filePath, 'utf-8');
  // explicitArray: true ensures children are always arrays
  const result = await parseStringPromise(xml, { explicitArray: true, mergeAttrs: false });

  const testCases: TestCase[] = [];
  let total = 0;
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let time = 0;

  const processTestSuite = (suite: XmlElement) => {
    // suite.$ contains attributes like name, time, tests, failures
    // suite.testcase is an array of testcases

    if (suite.testcase && Array.isArray(suite.testcase)) {
      suite.testcase.forEach((tc: XmlElement) => {
        const attrs = tc.$ || {};
        const name = attrs.name || 'unknown';
        const classname = attrs.classname || 'unknown';
        const duration = parseFloat(attrs.time || '0');

        // In xml2js with explicitArray: true, failure/skipped are arrays if they exist
        const isFailed = !!tc.failure;
        const isSkipped = !!tc.skipped;

        testCases.push({
          name,
          classname,
          time: duration,
          failure: isFailed ? 'Test failed' : undefined,
          skipped: isSkipped,
        });

        total++;
        time += duration;
        if (isFailed) {
          failed++;
        } else if (isSkipped) {
          skipped++;
        } else {
          passed++;
        }
      });
    }
  };

  // Check for <testsuites> root
  if (result.testsuites) {
    const testsuites = result.testsuites;
    // With explicitArray: true, children are arrays.
    if (testsuites.testsuite && Array.isArray(testsuites.testsuite)) {
      testsuites.testsuite.forEach(processTestSuite);
    }
  }
  // Check for <testsuite> root
  else if (result.testsuite) {
     // If root is testsuite, it is the object itself
     processTestSuite(result.testsuite);
  }

  return {
    total,
    passed,
    failed,
    skipped,
    time,
    testCases,
  };
}
