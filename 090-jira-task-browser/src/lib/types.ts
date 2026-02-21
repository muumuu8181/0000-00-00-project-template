export interface JiraIssue {
  id: string;
  key: string;
  fields: {
    summary: string;
    description?: string | object;
    status: {
      name: string;
      id: string;
      statusCategory: {
        key: string;
        colorName: string;
      };
    };
    assignee?: {
      accountId: string;
      displayName: string;
      avatarUrls: {
        "48x48": string;
      };
    } | null;
    updated: string;
    issuetype: {
      name: string;
      iconUrl: string;
    };
    priority?: {
      name: string;
      iconUrl: string;
    };
  };
  renderedFields?: {
    description?: string;
  };
}

export interface JiraTransition {
  id: string;
  name: string;
  to: {
    id: string;
    name: string;
    statusCategory: {
      key: string;
      colorName: string;
    };
  };
}

export interface SearchResult {
  issues: JiraIssue[];
  total: number;
}
