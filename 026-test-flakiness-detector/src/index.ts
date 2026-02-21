import * as core from '@actions/core';
import * as fs from 'fs';
import { runTestCommand } from './runner';
import { parseJUnitXML } from './parser';
import { detectFlakiness } from './detector';
import { addLabel, createComment } from './github';
import { uploadReport } from './artifact';

async function run() {
  try {
    const testCommand = core.getInput('test-command') || process.env.TEST_COMMAND || 'npm test';
    const reportPath = core.getInput('report-path') || process.env.REPORT_PATH || 'junit.xml';
    const token = core.getInput('github-token') || process.env.GITHUB_TOKEN;

    core.info(`Starting Test Flakiness Detector`);
    core.info(`Command: ${testCommand}`);
    core.info(`Report Path: ${reportPath}`);

    // --- Run 1 ---
    if (fs.existsSync(reportPath)) {
      fs.unlinkSync(reportPath);
    }

    core.startGroup('Run 1: Initial Test Execution');
    const exitCode1 = await runTestCommand(testCommand);
    core.endGroup();

    if (exitCode1 === 0) {
      core.info('Run 1 passed. No flakiness detected.');
      return;
    }

    core.info('Run 1 failed. Analyzing report...');

    if (!fs.existsSync(reportPath)) {
       core.setFailed(`Run 1 failed but no report found at ${reportPath}. Ensure your test command generates a JUnit XML report.`);
       return;
    }

    let result1;
    try {
      result1 = await parseJUnitXML(reportPath);
    } catch (error) {
      core.setFailed(`Failed to parse report from Run 1: ${error}`);
      return;
    }

    if (result1.failed === 0) {
      core.warning('Run 1 failed (exit code non-zero) but report shows 0 failures. This might be a runtime error or crash.');
    }

    // --- Run 2 ---
    // Clear report for second run
    if (fs.existsSync(reportPath)) {
      fs.unlinkSync(reportPath);
    }

    core.info('Re-running tests to detect flakiness...');
    core.startGroup('Run 2: Retry Execution');
    const exitCode2 = await runTestCommand(testCommand);
    core.endGroup();

    core.info('Run 2 complete. Analyzing report...');

    if (!fs.existsSync(reportPath)) {
       core.setFailed(`Run 2 failed but no report found at ${reportPath}.`);
       return;
    }

    let result2;
    try {
      result2 = await parseJUnitXML(reportPath);
    } catch (error) {
      core.setFailed(`Failed to parse report from Run 2: ${error}`);
      return;
    }

    // --- Analysis ---
    const report = detectFlakiness(result1, result2);

    if (report.summary.totalFlaky > 0) {
      core.warning(`Detected ${report.summary.totalFlaky} flaky tests!`);

      // Upload Artifact
      await uploadReport(report, 'flakiness-report');

      // GitHub Actions Integration
      if (token) {
        await addLabel(token, 'flaky-test');
        await createComment(token, report);
      } else {
        core.info('No GITHUB_TOKEN provided, skipping PR labeling/commenting.');
      }
    } else {
      core.info('No flaky tests detected. Failures appear consistent.');
    }

    // Final Exit Code Decision
    if (exitCode2 === 0) {
      core.info('Run 2 passed. Flaky tests were the cause of Run 1 failure.');
      // We exit 0 because the retry succeeded.
    } else {
      core.setFailed('Run 2 failed. Tests are likely broken, not just flaky.');
    }

  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed(`Unknown error: ${error}`);
    }
  }
}

run();
