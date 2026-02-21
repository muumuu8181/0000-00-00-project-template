import * as github from '@actions/github';
import * as core from '@actions/core';
import { FlakyReport } from './types';

export async function addLabel(token: string, label: string) {
  try {
    const octokit = github.getOctokit(token);
    const context = github.context;

    if (!context.payload.pull_request) {
      core.info('Not a pull request, skipping label addition.');
      return;
    }

    const { owner, repo } = context.repo;
    const pull_number = context.payload.pull_request.number;

    await octokit.rest.issues.addLabels({
      owner,
      repo,
      issue_number: pull_number,
      labels: [label],
    });
    core.info(`Added label '${label}' to PR #${pull_number}`);
  } catch (error) {
    core.warning(`Failed to add label: ${error}`);
  }
}

export async function createComment(token: string, report: FlakyReport) {
  try {
    const octokit = github.getOctokit(token);
    const context = github.context;

    if (!context.payload.pull_request) {
      core.info('Not a pull request, skipping comment creation.');
      return;
    }

    const { owner, repo } = context.repo;
    const pull_number = context.payload.pull_request.number;

    let body = `### ⚠️ Flaky Tests Detected\n\n`;
    body += `**Total Flaky Tests:** ${report.summary.totalFlaky}\n\n`;
    body += `| Test Name | Run 1 | Run 2 |\n`;
    body += `| --- | --- | --- |\n`;

    report.flakyTests.forEach((test) => {
      body += `| ${test.classname}::${test.name} | ${test.run1Status} | ${test.run2Status} |\n`;
    });

    await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: pull_number,
      body,
    });
    core.info(`Added comment to PR #${pull_number}`);
  } catch (error) {
    core.warning(`Failed to create comment: ${error}`);
  }
}
