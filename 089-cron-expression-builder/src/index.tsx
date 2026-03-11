import { List, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { useState, useEffect } from "react";
import { validateCron, describeCron, getNextRuns } from "./lib/cron-utils";

export default function Command() {
  const [expression, setExpression] = useState("");
  const [description, setDescription] = useState("");
  const [isValid, setIsValid] = useState(false);
  const [nextRuns, setNextRuns] = useState<Date[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!expression.trim()) {
      setIsValid(false);
      setErrorMsg("");
      return;
    }

    const { isValid: valid, message } = validateCron(expression);
    setIsValid(valid);
    if (valid) {
      setDescription(describeCron(expression));
      setNextRuns(getNextRuns(expression));
      setErrorMsg("");
    } else {
      setDescription("");
      setNextRuns([]);
      setErrorMsg(message || "Invalid expression");
    }
  }, [expression]);

  const showEmpty = !isValid;

  return (
    <List
      onSearchTextChange={setExpression}
      searchBarPlaceholder="Enter cron expression (e.g. * * * * *)"
      throttle={true}
    >
      {showEmpty ? (
        <List.EmptyView
          icon={
            expression
              ? { source: Icon.Warning, tintColor: Color.Red }
              : Icon.Pencil
          }
          title={
            expression ? "Invalid Cron Expression" : "Cron Expression Builder"
          }
          description={
            expression
              ? errorMsg
              : "Type a cron expression to see details (e.g. '*/5 * * * *')"
          }
        />
      ) : (
        <>
          <List.Section title="Description">
            <List.Item
              title={description}
              icon={Icon.Text}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    content={description}
                    title="Copy Description"
                  />
                  <Action.CopyToClipboard
                    content={expression}
                    title="Copy Expression"
                  />
                </ActionPanel>
              }
            />
          </List.Section>

          <List.Section title="Next Runs">
            {nextRuns.map((date, index) => (
              <List.Item
                key={index}
                title={date.toLocaleString()}
                subtitle={date.toLocaleDateString(undefined, {
                  weekday: "long",
                })}
                icon={Icon.Calendar}
                actions={
                  <ActionPanel>
                    <Action.CopyToClipboard
                      content={date.toISOString()}
                      title="Copy ISO Date"
                    />
                    <Action.CopyToClipboard
                      content={date.toLocaleString()}
                      title="Copy Local Date"
                    />
                  </ActionPanel>
                }
              />
            ))}
          </List.Section>

          <List.Section title="Copy Format">
            <List.Item
              title="Standard Cron"
              subtitle={expression}
              icon={Icon.Clipboard}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard content={expression} />
                </ActionPanel>
              }
            />
            <List.Item
              title="AWS EventBridge"
              subtitle={expression}
              icon={Icon.Cloud}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard content={expression} />
                </ActionPanel>
              }
            />
            <List.Item
              title="Kubernetes"
              subtitle={expression}
              icon={Icon.Box}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard content={expression} />
                </ActionPanel>
              }
            />
          </List.Section>
        </>
      )}
    </List>
  );
}
