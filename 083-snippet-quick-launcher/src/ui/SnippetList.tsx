import { List, ActionPanel, Action, Icon } from "@raycast/api";
import { useState, useMemo } from "react";
import { SnippetService } from "../utils/snippet-service";
import { extractVariables } from "../utils/template";
import { SnippetForm } from "./SnippetForm";

export function SnippetList() {
  const [searchText, setSearchText] = useState("");
  const snippetService = useMemo(() => new SnippetService(), []);
  const snippets = snippetService.search(searchText);

  return (
    <List
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search snippets..."
      throttle={true}
    >
      {snippets.map((snippet) => {
        const variables = extractVariables(snippet.content);
        const hasVariables = variables.length > 0;

        return (
          <List.Item
            key={snippet.id}
            title={snippet.title}
            subtitle={snippet.description}
            accessories={snippet.tags?.map((tag) => ({ tag }))}
            icon={Icon.Text}
            actions={
              <ActionPanel>
                {hasVariables ? (
                  <Action.Push
                    title="Fill Variables"
                    target={
                      <SnippetForm snippet={snippet} variables={variables} />
                    }
                    icon={Icon.Pencil}
                  />
                ) : (
                  <>
                    <Action.Paste content={snippet.content} />
                    <Action.CopyToClipboard content={snippet.content} />
                  </>
                )}
                <Action.CopyToClipboard
                  title="Copy Raw Content"
                  content={snippet.content}
                  shortcut={{ modifiers: ["cmd", "opt"], key: "c" }}
                  icon={Icon.CopyClipboard}
                />
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}
