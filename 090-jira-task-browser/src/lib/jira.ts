import { authorize } from "./oauth";
import { JiraIssue, JiraTransition, SearchResult } from "./types";

interface CloudResource {
  id: string;
  name: string;
  url: string;
  scopes: string[];
  avatarUrl: string;
}

export class JiraClient {
  private cloudId: string | null = null;

  private async getCloudId(): Promise<string> {
    if (this.cloudId) return this.cloudId;

    const accessToken = await authorize();
    const response = await fetch(
      "https://api.atlassian.com/oauth/token/accessible-resources",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch accessible resources");
    }

    const resources = (await response.json()) as CloudResource[];
    if (resources.length === 0) {
      throw new Error("No accessible Jira resources found");
    }

    this.cloudId = resources[0].id;
    return this.cloudId;
  }

  private async fetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const accessToken = await authorize();
    const cloudId = await this.getCloudId();
    const url = `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3${path}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `Jira API Error: ${response.status} ${response.statusText} - ${text}`,
      );
    }

    if (response.status === 204) {
      return {} as T;
    }

    return (await response.json()) as T;
  }

  async searchIssues(
    jql: string,
    startAt = 0,
    maxResults = 50,
  ): Promise<SearchResult> {
    const params = new URLSearchParams({
      jql,
      startAt: startAt.toString(),
      maxResults: maxResults.toString(),
      fields: "summary,status,assignee,updated,issuetype,priority,description",
    });
    return this.fetch<SearchResult>(`/search?${params.toString()}`);
  }

  async getIssue(issueKey: string): Promise<JiraIssue> {
    return this.fetch<JiraIssue>(
      `/issue/${issueKey}?fields=summary,status,assignee,updated,issuetype,priority,description&expand=renderedFields`,
    );
  }

  async getTransitions(issueKey: string): Promise<JiraTransition[]> {
    const data = await this.fetch<{ transitions: JiraTransition[] }>(
      `/issue/${issueKey}/transitions`,
    );
    return data.transitions;
  }

  async transitionIssue(issueKey: string, transitionId: string): Promise<void> {
    await this.fetch(`/issue/${issueKey}/transitions`, {
      method: "POST",
      body: JSON.stringify({
        transition: {
          id: transitionId,
        },
      }),
    });
  }

  async addWorklog(
    issueKey: string,
    timeSpentSeconds: number,
    comment?: string,
  ): Promise<void> {
    const body: Record<string, unknown> = {
      timeSpentSeconds: timeSpentSeconds,
    };

    if (comment) {
      body.comment = {
        type: "doc",
        version: 1,
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: comment,
              },
            ],
          },
        ],
      };
    }

    await this.fetch(`/issue/${issueKey}/worklog`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
}
