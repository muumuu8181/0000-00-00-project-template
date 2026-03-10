export interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string;
  html_url: string;
}

export interface ParsedCommit extends Commit {
  type: string | null;
  scope: string | null;
  subject: string | null;
  references: any[];
}

export interface PullRequest {
  number: number;
  title: string;
  html_url: string;
  author: string;
  merged_at: string;
  labels: string[];
}

export interface ChangelogConfig {
  owner: string;
  repo: string;
  token: string;
  fromTag?: string;
  toTag?: string;
}
