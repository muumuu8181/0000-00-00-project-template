import { List } from "@raycast/api";
import { JiraIssue } from "../lib/types";
import { IssueActions } from "./IssueActions";

interface Props {
  issue: JiraIssue;
  mutate: () => void;
}

export function IssueListItem({ issue, mutate }: Props) {
  return (
    <List.Item
      key={issue.id}
      title={issue.key}
      subtitle={issue.fields.summary}
      accessories={[
        { text: issue.fields.status.name, tooltip: "Status" },
        {
          text: issue.fields.assignee?.displayName ?? "Unassigned",
          tooltip: "Assignee",
        },
      ]}
      actions={<IssueActions issue={issue} mutate={mutate} />}
    />
  );
}
