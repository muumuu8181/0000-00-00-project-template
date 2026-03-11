import { List, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { useState, useMemo } from "react";
import { parseCronExpression } from "./lib/cron";

export default function Command() {
  const [searchText, setSearchText] = useState("");

  const result = useMemo(() => {
    return parseCronExpression(searchText);
  }, [searchText]);

  return (
    <List
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Enter cron expression (e.g. 0 9 * * 1-5)"
      throttle
    >
      {searchText === "" ? (
        <List.EmptyView
          icon={Icon.Clock}
          title="Cron Expression Builder"
          description="Type a cron expression to see details (e.g. */5 * * * *)"
        />
      ) : !result.isValid ? (
        <List.EmptyView
          icon={{ source: Icon.XMarkCircle, tintColor: Color.Red }}
          title="Invalid Expression"
          description={result.error}
        />
      ) : (
        <>
          <List.Section title="Description">
            <List.Item
              title={result.description || "No description available"}
              icon={{ source: Icon.Text, tintColor: Color.Green }}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    content={result.description || ""}
                    title="Copy Description"
                  />
                </ActionPanel>
              }
            />
          </List.Section>

          <List.Section title="Next Scheduled Runs">
            {result.nextRuns?.map((date, index) => (
              <List.Item
                key={index}
                title={date.toLocaleString()}
                icon={Icon.Calendar}
                actions={
                  <ActionPanel>
                    <Action.CopyToClipboard
                      content={date.toISOString()}
                      title="Copy Iso Date"
                    />
                  </ActionPanel>
                }
              />
            ))}
          </List.Section>

          <List.Section title="Copy Formats">
            <List.Item
              title="Standard Cron"
              subtitle={searchText}
              icon={Icon.Clipboard}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    content={searchText}
                    title="Copy Standard Cron"
                  />
                </ActionPanel>
              }
            />
            <List.Item
              title="Kubernetes"
              subtitle={searchText}
              icon={Icon.Cloud}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    content={searchText}
                    title="Copy Kubernetes Cron"
                  />
                </ActionPanel>
              }
            />
            <List.Item
              title="AWS EventBridge / Lambda"
              subtitle={`cron(${searchText})`}
              icon={Icon.Globe}
              accessories={[{ text: "May require adjustment (6 fields)" }]}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    content={`cron(${searchText})`}
                    title="Copy Aws Cron"
                  />
                </ActionPanel>
              }
            />
          </List.Section>
        </>
      )}
    </List>
  );
}
