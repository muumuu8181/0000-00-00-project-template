import { Octokit } from '@octokit/rest';
import { ChangelogConfig, Commit, PullRequest } from './types.js';

export class GitHubService {
  private octokit: Octokit;
  private config: ChangelogConfig;

  constructor(config: ChangelogConfig, octokit?: Octokit) {
    this.config = config;
    this.octokit = octokit || new Octokit({ auth: config.token });
  }

  async getCommits(): Promise<Commit[]> {
    try {
      if (this.config.fromTag && this.config.toTag) {
        const response = await this.octokit.repos.compareCommits({
          owner: this.config.owner,
          repo: this.config.repo,
          base: this.config.fromTag,
          head: this.config.toTag,
        });

        if (!response.data.commits) return [];

        return response.data.commits.map((c: any) => ({
          sha: c.sha,
          message: c.commit.message,
          author: c.author?.login || c.commit.author?.name || 'unknown',
          date: c.commit.author?.date || '',
          html_url: c.html_url || '',
        }));
      } else {
        const response = await this.octokit.repos.listCommits({
          owner: this.config.owner,
          repo: this.config.repo,
          per_page: 100,
        });

        return response.data.map((c: any) => ({
          sha: c.sha,
          message: c.commit.message,
          author: c.author?.login || c.commit.author?.name || 'unknown',
          date: c.commit.author?.date || '',
          html_url: c.html_url || '',
        }));
      }
    } catch (error) {
      console.error('Error fetching commits:', error);
      throw error;
    }
  }

  async getPullRequests(): Promise<PullRequest[]> {
    try {
      const response = await this.octokit.pulls.list({
        owner: this.config.owner,
        repo: this.config.repo,
        state: 'closed',
        sort: 'updated',
        direction: 'desc',
        per_page: 50,
      });

      return response.data
        .filter((pr: any) => pr.merged_at)
        .map((pr: any) => ({
          number: pr.number,
          title: pr.title,
          html_url: pr.html_url,
          author: pr.user?.login || 'unknown',
          merged_at: pr.merged_at,
          labels: pr.labels.map((l: any) => l.name),
        }));
    } catch (error) {
      console.error('Error fetching PRs:', error);
      throw error;
    }
  }
}
