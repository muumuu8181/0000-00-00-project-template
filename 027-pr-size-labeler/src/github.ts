import * as github from '@actions/github';
import { FileChange } from './types';

export class GitHubService {
  private octokit;
  private owner: string;
  private repo: string;
  private pullNumber: number;

  constructor(token: string) {
    this.octokit = github.getOctokit(token);
    this.owner = github.context.repo.owner;
    this.repo = github.context.repo.repo;
    this.pullNumber = github.context.payload.pull_request?.number || 0;
  }

  async getChangedFiles(): Promise<FileChange[]> {
    if (!this.pullNumber) {
      throw new Error('No pull request found in context');
    }

    const files: FileChange[] = [];
    let page = 1;
    const perPage = 100;
    let hasMore = true;

    // Manual pagination
    while (hasMore) {
      const { data } = await this.octokit.rest.pulls.listFiles({
        owner: this.owner,
        repo: this.repo,
        pull_number: this.pullNumber,
        per_page: perPage,
        page,
      });

      if (!data || data.length === 0) {
        hasMore = false;
        break;
      }

      for (const file of data) {
        files.push({
          filename: file.filename,
          additions: file.additions,
          deletions: file.deletions,
          status: file.status,
        });
      }

      if (data.length < perPage) {
        hasMore = false;
      }
      page++;
    }

    return files;
  }

  async addLabel(label: string): Promise<void> {
    if (!this.pullNumber) return;

    await this.octokit.rest.issues.addLabels({
      owner: this.owner,
      repo: this.repo,
      issue_number: this.pullNumber,
      labels: [label],
    });
  }

  async removeLabel(label: string): Promise<void> {
    if (!this.pullNumber) return;
    try {
      await this.octokit.rest.issues.removeLabel({
        owner: this.owner,
        repo: this.repo,
        issue_number: this.pullNumber,
        name: label,
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      // 404 means label not found, which is fine
      if (error.status !== 404) {
        throw error;
      }
    }
  }

  async getLabels(): Promise<string[]> {
    if (!this.pullNumber) return [];
    const { data } = await this.octokit.rest.issues.listLabelsOnIssue({
      owner: this.owner,
      repo: this.repo,
      issue_number: this.pullNumber,
    });
    return data.map((l) => l.name);
  }
}
