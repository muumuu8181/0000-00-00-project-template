import * as core from '@actions/core';
import * as github from '@actions/github';
import { Configuration, PRDetails } from './types';
import { matchFile, matchRegex } from './utils';

export class Labeler {
  private octokit: ReturnType<typeof github.getOctokit>;
  private config: Configuration;
  private enableRemoval: boolean;

  constructor(token: string, config: Configuration, enableRemoval: boolean) {
    this.octokit = github.getOctokit(token);
    this.config = config;
    this.enableRemoval = enableRemoval;
  }

  async getPRDetails(): Promise<PRDetails> {
    const context = github.context;
    const pr = context.payload.pull_request;

    if (!pr) {
      throw new Error('This action can only be run on Pull Requests.');
    }

    const { owner, repo } = context.repo;
    const number = pr.number;

    const { data: prData } = await this.octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: number,
    });

    const files: string[] = [];
    const iterator = this.octokit.paginate.iterator(
      this.octokit.rest.pulls.listFiles,
      {
        owner,
        repo,
        pull_number: number,
        per_page: 100,
      }
    );

    for await (const { data: listFiles } of iterator) {
      for (const file of listFiles) {
        files.push(file.filename);
      }
    }

    return {
      number,
      title: prData.title,
      branch: prData.head.ref,
      files,
    };
  }

  async run(): Promise<void> {
    const details = await this.getPRDetails();
    const { owner, repo } = github.context.repo;

    const allManagedLabels = new Set<string>();
    this.config.rules.forEach((rule) => {
      rule.labels.forEach((label) => allManagedLabels.add(label));
    });

    const labelsToApply = new Set<string>();

    for (const rule of this.config.rules) {
      const conditions: boolean[] = [];

      if (rule.files && rule.files.length > 0) {
        const hasFileMatch = details.files.some((file) =>
          matchFile(file, rule.files!)
        );
        conditions.push(hasFileMatch);
      }

      if (rule.title) {
        conditions.push(matchRegex(details.title, rule.title));
      }

      if (rule.branch) {
        conditions.push(matchRegex(details.branch, rule.branch));
      }

      if (conditions.length > 0 && conditions.every((c) => c)) {
        rule.labels.forEach((l) => labelsToApply.add(l));
      }
    }

    const { data: currentLabelsData } =
      await this.octokit.rest.issues.listLabelsOnIssue({
        owner,
        repo,
        issue_number: details.number,
      });

    const currentLabels = new Set(currentLabelsData.map((l) => l.name));

    const toAdd = [...labelsToApply].filter((l) => !currentLabels.has(l));
    const toRemove = this.enableRemoval
      ? [...currentLabels].filter(
          (l) => allManagedLabels.has(l) && !labelsToApply.has(l)
        )
      : [];

    if (toAdd.length > 0) {
      core.info(`Adding labels: ${toAdd.join(', ')}`);
      await this.octokit.rest.issues.addLabels({
        owner,
        repo,
        issue_number: details.number,
        labels: toAdd,
      });
    }

    if (toRemove.length > 0) {
      core.info(`Removing labels: ${toRemove.join(', ')}`);
      for (const label of toRemove) {
        try {
          await this.octokit.rest.issues.removeLabel({
            owner,
            repo,
            issue_number: details.number,
            name: label,
          });
        } catch (error) {
          core.warning(`Failed to remove label: ${label}. Error: ${error}`);
        }
      }
    }
  }
}
