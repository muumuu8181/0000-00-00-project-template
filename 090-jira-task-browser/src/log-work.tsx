import {
  ActionPanel,
  Action,
  Form,
  showToast,
  Toast,
  useNavigation,
  LaunchProps,
} from "@raycast/api";
import { useState } from "react";
import { JiraClient } from "./lib/jira";

interface Props {
  issueKey?: string;
  onWorkLogged?: () => void;
  arguments?: { issueKey?: string };
}

export function LogWork(
  props: Props | LaunchProps<{ arguments: { issueKey?: string } }>,
) {
  // Determine issueKey from props or arguments
  const initialIssueKey =
    (props as Props).issueKey ??
    (props as LaunchProps<{ arguments: { issueKey?: string } }>).arguments
      ?.issueKey ??
    "";

  const [issueKey, setIssueKey] = useState(initialIssueKey);
  const [timeSpent, setTimeSpent] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { pop } = useNavigation();

  const handleSubmit = async (values: {
    issueKey: string;
    timeSpent: string;
    comment: string;
  }) => {
    if (!values.issueKey) {
      showToast(Toast.Style.Failure, "Issue Key is missing");
      return;
    }

    setLoading(true);
    try {
      const client = new JiraClient();
      const seconds = parseTimeSpent(values.timeSpent);
      if (seconds === 0) {
        throw new Error("Invalid time format. Use 1h, 30m, etc.");
      }

      await client.addWorklog(values.issueKey, seconds, values.comment);

      showToast(
        Toast.Style.Success,
        "Work logged",
        `${values.timeSpent} on ${values.issueKey}`,
      );

      if ((props as Props).onWorkLogged) {
        (props as Props).onWorkLogged?.();
      }

      // If popped from navigation stack
      try {
        pop();
      } catch (e) {
        // Ignore if valid
      }
    } catch (error) {
      showToast(Toast.Style.Failure, "Failed to log work", String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form
      isLoading={loading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Log Work" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="issueKey"
        title="Issue Key"
        value={issueKey}
        placeholder="ISSUE-123"
        onChange={setIssueKey}
      />
      <Form.TextField
        id="timeSpent"
        title="Time Spent"
        placeholder="e.g. 1h 30m"
        value={timeSpent}
        onChange={setTimeSpent}
      />
      <Form.TextArea
        id="comment"
        title="Comment"
        placeholder="What did you do?"
        value={comment}
        onChange={setComment}
      />
    </Form>
  );
}

function parseTimeSpent(input: string): number {
  let totalSeconds = 0;
  const regex = /(\d+)([wdhm])/g;
  let match;
  while ((match = regex.exec(input)) !== null) {
    const value = parseInt(match[1]);
    const unit = match[2];
    if (unit === "w")
      totalSeconds += value * 5 * 8 * 3600; // 1w = 5d = 40h
    else if (unit === "d")
      totalSeconds += value * 8 * 3600; // 1d = 8h
    else if (unit === "h") totalSeconds += value * 3600;
    else if (unit === "m") totalSeconds += value * 60;
  }
  // Fallback for just integer (minutes? usually Jira assumes minutes if just number, but let's strict)
  return totalSeconds;
}

export default LogWork;
