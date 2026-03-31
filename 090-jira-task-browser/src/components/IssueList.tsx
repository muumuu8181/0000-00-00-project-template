import { Action, ActionPanel, List, Color, Icon } from "@raycast/api";
import { JiraIssue } from "../types";
import { IssueDetail } from "./IssueDetail";
import { getJiraUrl } from "../api/jira";

interface IssueListProps {
  issues: JiraIssue[];
  isLoading: boolean;
  onSearchChange?: (text: string) => void;
  searchBarPlaceholder?: string;
  refresh?: () => void;
}

const statusColorMap: Record<string, Color> = {
  "blue-gray": Color.SecondaryText,
  yellow: Color.Yellow,
  green: Color.Green,
  red: Color.Red,
  "medium-gray": Color.SecondaryText,
  "warm-red": Color.Red,
};

export function IssueList({
  issues,
  isLoading,
  onSearchChange,
  searchBarPlaceholder,
  refresh,
}: IssueListProps) {
  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={onSearchChange}
      searchBarPlaceholder={searchBarPlaceholder}
      throttle
    >
      {issues.map((issue) => (
        <List.Item
          key={issue.id}
          title={issue.key}
          subtitle={issue.fields.summary}
          accessories={[
            {
              tag: {
                value: issue.fields.status.name,
                color:
                  statusColorMap[
                    issue.fields.status.statusCategory?.colorName || ""
                  ] || Color.SecondaryText,
              },
            },
            {
              icon: issue.fields.priority?.iconUrl
                ? { source: issue.fields.priority.iconUrl }
                : undefined,
              tooltip: issue.fields.priority?.name,
            },
            {
              icon: issue.fields.issuetype.iconUrl
                ? { source: issue.fields.issuetype.iconUrl }
                : undefined,
              tooltip: issue.fields.issuetype.name,
            },
          ]}
          actions={
            <ActionPanel>
              <Action.Push
                title="View Details"
                target={<IssueDetail issue={issue} refresh={refresh} />}
                icon={Icon.Eye}
              />
              <Action.OpenInBrowser
                url={`${getJiraUrl()}/browse/${issue.key}`}
                title="Open in Browser"
              />
              <Action.CopyToClipboard content={issue.key} title="Copy Key" />
              <Action.CopyToClipboard
                content={`${getJiraUrl()}/browse/${issue.key}`}
                title="Copy Link"
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
