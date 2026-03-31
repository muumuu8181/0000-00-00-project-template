export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    description?: string | Record<string, unknown>; // Can be ADF or string
    issuetype: {
      name: string;
      iconUrl?: string;
    };
    priority?: {
      name: string;
      iconUrl?: string;
    };
    status: {
      name: string;
      statusCategory?: {
        colorName: string;
      };
    };
    assignee: {
      displayName: string;
      avatarUrls?: {
        "48x48": string;
      };
      accountId?: string;
    } | null;
    created: string;
    updated: string;
  };
}

export interface Transition {
  id: string;
  name: string;
  to: {
    name: string;
    statusCategory?: {
      colorName: string;
    };
  };
}

export interface JiraSearchResponse {
  issues: JiraIssue[];
  total: number;
  startAt: number;
  maxResults: number;
}

export interface WorklogPayload {
  comment?: {
    content: Array<{
      content: Array<{
        text: string;
        type: string;
      }>;
      type: string;
    }>;
    type: string;
    version: number;
  };
  started?: string;
  timeSpentSeconds?: number;
  timeSpent?: string;
}
