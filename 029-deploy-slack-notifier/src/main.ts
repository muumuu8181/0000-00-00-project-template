import * as core from '@actions/core';
import * as github from '@actions/github';
import { SlackNotifier } from './slack';
import { ActionInputs, Status } from './types';

export async function run() {
  try {
    const webhookUrl = core.getInput('webhook-url', { required: true });
    // Status can be any string, but we cast to Status type. Should validate?
    const statusInput = core.getInput('status', { required: true });
    const status = statusInput as Status;
    const environment = core.getInput('environment');
    const message = core.getInput('message');
    const durationInput = core.getInput('duration');

    // GitHub Context
    const context = github.context;
    const repoName = context.payload.repository?.full_name || `${context.repo.owner}/${context.repo.repo}`;
    const ref = context.ref;
    const sha = context.sha;
    const actor = context.actor;
    const runId = context.runId;
    const workflow = context.workflow;

    // Get commit message
    let commitMessage = '';
    if (context.payload.pull_request) {
        commitMessage = context.payload.pull_request.title;
    } else if (context.payload.head_commit) {
        commitMessage = context.payload.head_commit.message;
    } else {
        // Fallback
        commitMessage = 'No commit message available';
    }

    let duration: number | undefined;
    if (durationInput) {
      const parsed = parseInt(durationInput, 10);
      if (!isNaN(parsed)) {
        duration = parsed;
      }
    }

    const inputs: ActionInputs = {
      webhookUrl,
      status,
      environment,
      message,
      repoName,
      ref,
      sha,
      authorName: actor,
      commitMessage,
      workflow,
      runId,
      duration
    };

    const notifier = new SlackNotifier(webhookUrl);
    await notifier.send(inputs);
    core.info('Slack notification sent successfully.');

  } catch (error: any) {
    core.setFailed(error.message);
  }
}

if (require.main === module) {
  run();
}
