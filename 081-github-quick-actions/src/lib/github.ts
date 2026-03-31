import { Octokit } from 'octokit';
import { getPreferenceValues } from '@raycast/api';

// Types
export interface Repository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  owner: {
    login: string;
    avatar_url: string;
  };
}

export interface PullRequest {
  id: number;
  number: number;
  title: string;
  html_url: string;
  state: string;
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
  repository_url: string;
}

export interface Notification {
  id: string;
  subject: {
    title: string;
    url: string;
    type: string;
  };
  repository: {
    full_name: string;
  };
  unread: boolean;
  updated_at: string;
}

export interface WorkflowRun {
  id: number;
  name: string | null;
  status: string | null;
  conclusion: string | null;
  html_url: string;
  created_at: string;
}

// Client
let octokitInstance: Octokit | null = null;

export function setOctokitInstance(instance: Octokit) {
  octokitInstance = instance;
}

export function getOctokit(): Octokit {
  if (octokitInstance) return octokitInstance;

  try {
    const preferences = getPreferenceValues<{ token: string }>();
    octokitInstance = new Octokit({ auth: preferences.token });
  } catch (error) {
    // Fallback for non-Raycast environments (e.g. tests or when running outside Raycast)
    // We expect tests to use setOctokitInstance or mock getPreferenceValues
    if (process.env.GITHUB_TOKEN) {
      octokitInstance = new Octokit({ auth: process.env.GITHUB_TOKEN });
    } else {
      octokitInstance = new Octokit();
    }
  }
  return octokitInstance;
}

// API Functions

export async function searchRepositories(query: string): Promise<Repository[]> {
  const octokit = getOctokit();
  if (!query) return [];

  const response = await octokit.rest.search.repos({
    q: query,
    sort: 'stars',
    order: 'desc',
    per_page: 20,
  });

  return response.data.items.map((item) => ({
    id: item.id,
    name: item.name,
    full_name: item.full_name,
    html_url: item.html_url,
    description: item.description,
    owner: {
      login: item.owner?.login || '',
      avatar_url: item.owner?.avatar_url || '',
    },
  }));
}

export async function getMyPullRequests(): Promise<PullRequest[]> {
  const octokit = getOctokit();
  // Search for open PRs created by the authenticated user
  const response = await octokit.rest.search.issuesAndPullRequests({
    q: 'is:pr is:open author:@me archived:false',
    sort: 'updated',
    order: 'desc',
    per_page: 20,
  });

  return response.data.items.map((item) => ({
    id: item.id,
    number: item.number,
    title: item.title,
    html_url: item.html_url,
    state: item.state,
    user: {
      login: item.user?.login || '',
      avatar_url: item.user?.avatar_url || '',
    },
    created_at: item.created_at,
    repository_url: item.repository_url,
  }));
}

export async function createIssue(
  owner: string,
  repo: string,
  title: string,
  body: string,
): Promise<string> {
  const octokit = getOctokit();
  const response = await octokit.rest.issues.create({
    owner,
    repo,
    title,
    body,
  });
  return response.data.html_url;
}

export async function getNotifications(): Promise<Notification[]> {
  const octokit = getOctokit();
  const response = await octokit.rest.activity.listNotificationsForAuthenticatedUser({
    all: false,
    per_page: 20,
  });

  return response.data.map((item) => ({
    id: item.id,
    subject: {
      title: item.subject.title,
      url: item.subject.url,
      type: item.subject.type,
    },
    repository: {
      full_name: item.repository.full_name,
    },
    unread: item.unread,
    updated_at: item.updated_at,
  }));
}

export async function getWorkflowRuns(owner: string, repo: string): Promise<WorkflowRun[]> {
  const octokit = getOctokit();
  const response = await octokit.rest.actions.listWorkflowRunsForRepo({
    owner,
    repo,
    per_page: 10,
  });

  return response.data.workflow_runs.map((run) => ({
    id: run.id,
    name: run.name || null,
    status: run.status,
    conclusion: run.conclusion,
    html_url: run.html_url,
    created_at: run.created_at,
  }));
}
