import * as github from '@actions/github';
import { CoverageResult } from './logic';

/**
 * Posts a coverage report comment to the Pull Request.
 *
 * @param token - The GitHub token.
 * @param result - The coverage result to report.
 */
export async function postComment(
  token: string,
  result: CoverageResult
): Promise<void> {
  const octokit = github.getOctokit(token);
  const context = github.context;

  if (context.eventName !== 'pull_request') {
    console.log('Not a pull request, skipping comment.');
    return;
  }

  const prNumber = context.payload.pull_request?.number;
  if (!prNumber) {
    console.log('No PR number found, skipping comment.');
    return;
  }

  const body = formatComment(result);

  try {
    await octokit.rest.issues.createComment({
      ...context.repo,
      issue_number: prNumber,
      body,
    });
    console.log(`Comment posted to PR #${prNumber}`);
  } catch (error) {
    console.error('Failed to post comment:', error);
    // Don't throw, failing to comment shouldn't necessarily break the build if the check failed anyway
    // but the main process will handle exit codes based on result.isSuccess
  }
}

/**
 * Formats the coverage result into a Markdown comment.
 *
 * @param result - The coverage result.
 * @returns The formatted Markdown string.
 */
export function formatComment(result: CoverageResult): string {
  const icon = result.isSuccess ? '✅' : '❌';
  let deltaStr = '';

  if (result.delta !== undefined) {
    const sign = result.delta > 0 ? '+' : '';
    const trendIcon = result.delta > 0 ? '📈' : result.delta < 0 ? '📉' : '➖';
    deltaStr = `${sign}${result.delta}% ${trendIcon}`;
  }

  return `## Coverage Report ${icon}

| Metric | Value |
| :--- | :--- |
| **Current Coverage** | **${result.current}%** ${deltaStr} |
| **Threshold** | ${result.threshold}% |
| **Status** | ${result.isSuccess ? 'Passed' : 'Failed'} |

${!result.isSuccess ? '> ⚠️ **Coverage is below the configured threshold!**' : ''}
`;
}
