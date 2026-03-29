import { Detail } from "@raycast/api";
import { JiraIssue } from "../lib/types";
import { IssueActions } from "./IssueActions";

interface Props {
  issue: JiraIssue;
  mutate: () => void;
}

export function IssueDetail({ issue, mutate }: Props) {
  const markdown = `
# ${issue.fields.summary}

**Status**: ${issue.fields.status.name}
**Assignee**: ${issue.fields.assignee?.displayName ?? "Unassigned"}

---

${issue.fields.description && typeof issue.fields.description === "string" ? issue.fields.description : "No description or ADF format"}
  `;

  return (
    <Detail
      markdown={markdown}
      actions={<IssueActions issue={issue} mutate={mutate} />}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Key" text={issue.key} />
          <Detail.Metadata.Label
            title="Type"
            text={issue.fields.issuetype.name}
          />
          <Detail.Metadata.Label
            title="Priority"
            text={issue.fields.priority?.name}
          />
          <Detail.Metadata.Label
            title="Status"
            text={issue.fields.status.name}
          />
          <Detail.Metadata.Label
            title="Assignee"
            text={issue.fields.assignee?.displayName ?? "Unassigned"}
          />
        </Detail.Metadata>
      }
    />
  );
}
