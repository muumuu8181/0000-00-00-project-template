import {
  ActionPanel,
  Action,
  Icon,
  getPreferenceValues,
  showToast,
  Toast,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { JiraIssue } from "../lib/types";
import { IssueDetail } from "./IssueDetail";
import { LogWork } from "../log-work";
import { JiraClient } from "../lib/jira";

interface Props {
  issue: JiraIssue;
  mutate: () => void;
}

export function IssueActions({ issue, mutate }: Props) {
  const preferences = getPreferenceValues<{ domain: string }>();
  const { data: transitions, isLoading } = usePromise(
    async (key: string) => {
      const client = new JiraClient();
      return client.getTransitions(key);
    },
    [issue.key],
  );

  const client = new JiraClient();

  const handleTransition = async (transitionId: string) => {
    try {
      await client.transitionIssue(issue.key, transitionId);
      showToast(Toast.Style.Success, "Transitioned issue", issue.key);
      mutate();
    } catch (error) {
      showToast(Toast.Style.Failure, "Failed to transition", String(error));
    }
  };

  return (
    <ActionPanel>
      <Action.Push
        title="Show Details"
        icon={Icon.Sidebar}
        target={<IssueDetail issue={issue} mutate={mutate} />}
      />
      <Action.OpenInBrowser
        title="Open in Browser"
        url={`https://${preferences.domain || "jira"}.atlassian.net/browse/${issue.key}`}
      />
      <Action.Push
        title="Log Work"
        icon={Icon.Stopwatch}
        target={<LogWork issueKey={issue.key} onWorkLogged={mutate} />}
      />
      <ActionPanel.Submenu
        title="Transition Status"
        icon={Icon.ArrowRight}
        isLoading={isLoading}
      >
        {transitions?.map((t) => (
          <Action
            key={t.id}
            title={t.name}
            onAction={() => handleTransition(t.id)}
          />
        ))}
      </ActionPanel.Submenu>
    </ActionPanel>
  );
}
