import * as core from '@actions/core';
import { parseLcov } from './parser';
import { checkCoverage } from './logic';
import { postComment } from './commenter';
import fs from 'fs';

/**
 * Main execution function.
 */
export async function run(): Promise<void> {
  try {
    const coverageFile = core.getInput('coverage_file', { required: true });
    const thresholdStr = core.getInput('threshold', { required: true });
    const token = core.getInput('token', { required: true });
    const previousCoverageStr = core.getInput('previous_coverage');

    if (!fs.existsSync(coverageFile)) {
      throw new Error(`Coverage file not found at: ${coverageFile}`);
    }

    const threshold = parseFloat(thresholdStr);
    if (isNaN(threshold)) {
      throw new Error(`Invalid threshold value: ${thresholdStr}`);
    }

    let previousCoverage: number | undefined;
    if (previousCoverageStr) {
      previousCoverage = parseFloat(previousCoverageStr);
      if (isNaN(previousCoverage)) {
        console.warn(
          `Invalid previous_coverage value: ${previousCoverageStr}, ignoring.`
        );
        previousCoverage = undefined;
      }
    }

    console.log(`Reading coverage from ${coverageFile}...`);
    const summary = await parseLcov(coverageFile);
    console.log(`Current coverage: ${summary.lines.pct}%`);

    const result = checkCoverage(summary, threshold, previousCoverage);

    // Output variables
    core.setOutput('coverage', result.current);
    if (result.delta !== undefined) {
      core.setOutput('delta', result.delta);
    }
    core.setOutput('success', result.isSuccess);

    // Post comment
    console.log('Posting PR comment...');
    await postComment(token, result);

    if (!result.isSuccess) {
      core.setFailed(
        `Coverage (${result.current}%) is below the threshold (${result.threshold}%).`
      );
    } else {
      console.log('Coverage check passed!');
    }
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message);
    } else {
      core.setFailed('Unknown error occurred');
    }
  }
}
