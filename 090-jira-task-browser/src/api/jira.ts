import { getPreferenceValues } from "@raycast/api";
import { JiraIssue, JiraSearchResponse, Transition } from "../types";

interface Preferences {
  domain: string;
  email?: string;
  apiToken?: string;
}

const getBaseUrl = () => {
  const prefs = getPreferenceValues<Preferences>();
  // Remove protocol if present to avoid duplication
  const domain = prefs.domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${domain}`;
};

export const getJiraUrl = () => getBaseUrl();

const getHeaders = () => {
  const prefs = getPreferenceValues<Preferences>();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (prefs.email && prefs.apiToken) {
    headers["Authorization"] =
      `Basic ${Buffer.from(`${prefs.email}:${prefs.apiToken}`).toString("base64")}`;
  }

  return headers;
};

export async function searchIssues(jql: string): Promise<JiraIssue[]> {
  const url = `${getBaseUrl()}/rest/api/3/search?jql=${encodeURIComponent(jql)}&fields=summary,status,priority,assignee,issuetype,created,updated,description`;
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Jira API Error: ${response.status} ${response.statusText} - ${text}`,
    );
  }

  const data = (await response.json()) as JiraSearchResponse;
  return data.issues;
}

export async function getAssignedIssues(): Promise<JiraIssue[]> {
  return searchIssues(
    "assignee = currentUser() AND resolution = Unresolved ORDER BY updated DESC",
  );
}

export async function getTransitions(
  issueIdOrKey: string,
): Promise<Transition[]> {
  const url = `${getBaseUrl()}/rest/api/3/issue/${issueIdOrKey}/transitions`;
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    throw new Error(`Failed to fetch transitions: ${response.statusText}`);
  }

  const data = (await response.json()) as { transitions: Transition[] };
  return data.transitions;
}

export async function transitionIssue(
  issueIdOrKey: string,
  transitionId: string,
): Promise<void> {
  const url = `${getBaseUrl()}/rest/api/3/issue/${issueIdOrKey}/transitions`;
  const body = JSON.stringify({
    transition: {
      id: transitionId,
    },
  });

  const response = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
    body,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to transition issue: ${text}`);
  }
}

export async function addWorklog(
  issueIdOrKey: string,
  timeSpent: string,
  comment: string,
): Promise<void> {
  const url = `${getBaseUrl()}/rest/api/3/issue/${issueIdOrKey}/worklog`;

  const adfComment = {
    version: 1,
    type: "doc",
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

  const body = {
    timeSpent,
    comment: adfComment,
  };

  const response = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to add worklog: ${text}`);
  }
}
