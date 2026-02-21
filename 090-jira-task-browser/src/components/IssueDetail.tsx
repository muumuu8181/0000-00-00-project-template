import { Detail, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { JiraIssue } from "../types";
import { getJiraUrl } from "../api/jira";
import { TransitionAction } from "./TransitionAction";
import { WorklogAction } from "./WorklogAction";

interface IssueDetailProps {
  issue: JiraIssue;
  refresh?: () => void;
}

export function IssueDetail({ issue, refresh }: IssueDetailProps) {
  let description = "*No description*";

  if (typeof issue.fields.description === "string") {
    description = issue.fields.description;
  } else if (
    issue.fields.description &&
    typeof issue.fields.description === "object"
  ) {
    // Very basic ADF handling or fallback
    description = "*Description is in ADF format.*";
    // TODO: Implement ADF to Markdown converter if needed
  }

  const md = `
# ${issue.key}: ${issue.fields.summary}

---

${description}
  `;

  return (
    <Detail
      markdown={md}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label
            title="Status"
            text={issue.fields.status.name}
            icon={{ source: Icon.Circle, tintColor: Color.Blue }}
          />
          <Detail.Metadata.Label
            title="Priority"
            text={issue.fields.priority?.name || "None"}
            icon={
              issue.fields.priority?.iconUrl
                ? { source: issue.fields.priority.iconUrl }
                : undefined
            }
          />
          <Detail.Metadata.Label
            title="Type"
            text={issue.fields.issuetype.name}
            icon={
              issue.fields.issuetype.iconUrl
                ? { source: issue.fields.issuetype.iconUrl }
                : undefined
            }
          />
          <Detail.Metadata.Label
            title="Assignee"
            text={issue.fields.assignee?.displayName || "Unassigned"}
            icon={
              issue.fields.assignee?.avatarUrls?.["48x48"]
                ? { source: issue.fields.assignee.avatarUrls["48x48"] }
                : undefined
            }
          />
          <Detail.Metadata.Label
            title="Created"
            text={new Date(issue.fields.created).toLocaleDateString()}
          />
          <Detail.Metadata.Label
            title="Updated"
            text={new Date(issue.fields.updated).toLocaleDateString()}
          />
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          <Action.Push
            title="Transition Status"
            icon={Icon.ArrowRight}
            target={<TransitionAction issue={issue} onTransition={refresh} />}
          />
          <Action.Push
            title="Log Work"
            icon={Icon.Clock}
            target={<WorklogAction issue={issue} onWorklog={refresh} />}
          />
          <Action.OpenInBrowser url={`${getJiraUrl()}/browse/${issue.key}`} />
        </ActionPanel>
      }
    />
  );
}
