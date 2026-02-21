import { Octokit } from '@octokit/rest';

export interface NotifierConfig {
  githubToken: string;
  owner: string;
  repo: string;
  staleDays: number;
  dryRun: boolean;
}

interface Branch {
  name: string;
  commit: {
    sha: string;
    url: string;
  };
}

export class StaleBranchNotifier {
  private octokit: Octokit;
  private config: NotifierConfig;

  constructor(config: NotifierConfig) {
    this.config = config;
    this.octokit = new Octokit({ auth: config.githubToken });
  }

  async run(): Promise<void> {
    console.log(`Starting Stale Branch Notifier...`);
    console.log(
      `Config: Stale Days: ${this.config.staleDays}, Dry Run: ${this.config.dryRun}`
    );

    try {
      const branches = await this.listBranches();
      console.log(`Found ${branches.length} branches.`);

      for (const branch of branches) {
        if (branch.name === 'main' || branch.name === 'master') {
          continue;
        }

        const lastCommitDate = await this.getLastCommitDate(branch.commit.sha);
        if (this.isStale(lastCommitDate)) {
          console.log(
            `Branch '${branch.name}' is stale. Last commit: ${lastCommitDate}`
          );
          await this.handleStaleBranch(branch.name, lastCommitDate);
        }
      }
    } catch (error) {
      console.error('Error running notifier:', error);
      throw error;
    }
  }

  private async listBranches(): Promise<Branch[]> {
    const branches = await this.octokit.paginate(this.octokit.repos.listBranches, {
      owner: this.config.owner,
      repo: this.config.repo,
      per_page: 100,
    });
    return branches as Branch[];
  }

  private async getLastCommitDate(sha: string): Promise<string> {
    const { data } = await this.octokit.git.getCommit({
      owner: this.config.owner,
      repo: this.config.repo,
      commit_sha: sha,
    });
    return data.author.date;
  }

  private isStale(dateStr: string): boolean {
    const commitDate = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - commitDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > this.config.staleDays;
  }

  private async handleStaleBranch(
    branchName: string,
    lastCommitDate: string
  ): Promise<void> {
    // Check for open PRs
    const prs = await this.octokit.pulls.list({
      owner: this.config.owner,
      repo: this.config.repo,
      head: `${this.config.owner}:${branchName}`,
      state: 'open',
    });

    if (prs.data.length > 0) {
      // Notify on PR
      const pr = prs.data[0];
      const message = `This PR is stale. The branch '${branchName}' hasn't been updated since ${lastCommitDate}. Please update or close it.`;

      if (this.config.dryRun) {
        console.log(`[DRY RUN] Would comment on PR #${pr.number}: ${message}`);
        console.log(`[DRY RUN] Would close PR #${pr.number}`);
      } else {
        await this.octokit.issues.createComment({
          owner: this.config.owner,
          repo: this.config.repo,
          issue_number: pr.number,
          body: message,
        });
        // Auto-close PR
        await this.octokit.pulls.update({
          owner: this.config.owner,
          repo: this.config.repo,
          pull_number: pr.number,
          state: 'closed',
        });
        console.log(`Commented on and closed PR #${pr.number}`);
      }
    } else {
      // Create an Issue
      const title = `Stale Branch: ${branchName}`;
      const body = `The branch '${branchName}' is stale. It hasn't been updated since ${lastCommitDate}. Please delete it if it's no longer needed.`;

      if (this.config.dryRun) {
        console.log(`[DRY RUN] Would create issue: ${title}`);
      } else {
        // Check if issue already exists to avoid spamming?
        // For simplicity, just create. (In real implementation, we should check)
        await this.octokit.issues.create({
          owner: this.config.owner,
          repo: this.config.repo,
          title,
          body,
        });
        console.log(`Created issue for branch '${branchName}'`);
      }
    }
  }
}
