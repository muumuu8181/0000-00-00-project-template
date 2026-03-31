import {
  Action,
  ActionPanel,
  Form,
  Icon,
  showToast,
  Toast,
  useNavigation,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { JiraIssue, Transition } from "../types";
import { getTransitions, transitionIssue } from "../api/jira";

interface TransitionActionProps {
  issue: JiraIssue;
  onTransition?: () => void;
}

export function TransitionAction({
  issue,
  onTransition,
}: TransitionActionProps) {
  const [transitions, setTransitions] = useState<Transition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { pop } = useNavigation();

  useEffect(() => {
    getTransitions(issue.id)
      .then(setTransitions)
      .catch((err) =>
        showToast(
          Toast.Style.Failure,
          "Failed to load transitions",
          String(err),
        ),
      )
      .finally(() => setIsLoading(false));
  }, [issue.id]);

  async function handleSubmit(values: { transition: string }) {
    if (!values.transition) return;
    try {
      await showToast(Toast.Style.Animated, "Transitioning issue...");
      await transitionIssue(issue.id, values.transition);
      await showToast(Toast.Style.Success, "Issue transitioned");
      onTransition?.();
      pop();
    } catch (err) {
      await showToast(Toast.Style.Failure, "Failed to transition", String(err));
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Transition Issue"
            onSubmit={handleSubmit}
            icon={Icon.ArrowRight}
          />
        </ActionPanel>
      }
    >
      <Form.Dropdown id="transition" title="Transition To" autoFocus>
        {transitions.map((t) => (
          <Form.Dropdown.Item key={t.id} value={t.id} title={t.name} />
        ))}
      </Form.Dropdown>
    </Form>
  );
}
