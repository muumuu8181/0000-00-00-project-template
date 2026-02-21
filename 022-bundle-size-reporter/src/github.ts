import * as github from '@actions/github';
import * as core from '@actions/core';

const COMMENT_HEADER = '<!-- bundle-size-reporter-comment -->';

export async function postComment(token: string, body: string, prNumber?: number): Promise<void> {
  if (!token) {
    core.warning('No GitHub token provided. Skipping comment.');
    return;
  }

  const octokit = github.getOctokit(token);
  const context = github.context;
  const issue_number = prNumber || context.payload.pull_request?.number;

  if (!issue_number) {
    core.warning('No PR number found (not in PR context and no --pr arg). Skipping comment.');
    return;
  }

  const commentBody = `${COMMENT_HEADER}\n${body}`;

  try {
    const { data: comments } = await octokit.rest.issues.listComments({
      ...context.repo,
      issue_number,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existingComment = comments.find((c: any) => c.body && c.body.includes(COMMENT_HEADER));

    if (existingComment) {
      await octokit.rest.issues.updateComment({
        ...context.repo,
        comment_id: existingComment.id,
        body: commentBody,
      });
      core.info(`Updated comment ${existingComment.id}`);
    } else {
      await octokit.rest.issues.createComment({
        ...context.repo,
        issue_number,
        body: commentBody,
      });
      core.info(`Created new comment on PR #${issue_number}`);
    }
  } catch (error) {
    core.error(`Failed to post comment: ${(error as Error).message}`);
    throw error;
  }
}
