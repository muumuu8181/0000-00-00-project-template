import {
  Action,
  ActionPanel,
  Form,
  Icon,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { JiraIssue } from "../types";
import { addWorklog } from "../api/jira";

interface WorklogActionProps {
  issue: JiraIssue;
  onWorklog?: () => void;
}

export function WorklogAction({ issue, onWorklog }: WorklogActionProps) {
  const { pop } = useNavigation();

  async function handleSubmit(values: { timeSpent: string; comment: string }) {
    if (!values.timeSpent) return;
    try {
      await showToast(Toast.Style.Animated, "Logging work...");
      await addWorklog(issue.id, values.timeSpent, values.comment);
      await showToast(Toast.Style.Success, "Work logged");
      onWorklog?.();
      pop();
    } catch (err) {
      await showToast(Toast.Style.Failure, "Failed to log work", String(err));
    }
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Log Work"
            onSubmit={handleSubmit}
            icon={Icon.Check}
          />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="timeSpent"
        title="Time Spent"
        placeholder="e.g. 2h 30m"
        autoFocus
      />
      <Form.TextArea
        id="comment"
        title="Comment"
        placeholder="Work description..."
      />
    </Form>
  );
}
