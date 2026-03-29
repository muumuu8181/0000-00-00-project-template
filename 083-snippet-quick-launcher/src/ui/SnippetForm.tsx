import {
  Form,
  ActionPanel,
  Action,
  Clipboard,
  showHUD,
  closeMainWindow,
} from "@raycast/api";
import { Snippet } from "../types";
import { fillTemplate } from "../utils/template";

interface SnippetFormProps {
  snippet: Snippet;
  variables: string[];
}

export function SnippetForm({ snippet, variables }: SnippetFormProps) {
  return (
    <Form
      navigationTitle={`Fill: ${snippet.title}`}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Paste Snippet"
            onSubmit={async (values) => {
              const filled = fillTemplate(
                snippet.content,
                values as Record<string, string>,
              );
              await Clipboard.paste(filled);
              await closeMainWindow();
              await showHUD("Snippet pasted");
            }}
          />
          <Action.SubmitForm
            title="Copy to Clipboard"
            onSubmit={async (values) => {
              const filled = fillTemplate(
                snippet.content,
                values as Record<string, string>,
              );
              await Clipboard.copy(filled);
              await closeMainWindow();
              await showHUD("Snippet copied to clipboard");
            }}
          />
        </ActionPanel>
      }
    >
      {variables.map((variable) => (
        <Form.TextField
          id={variable}
          title={variable}
          key={variable}
          placeholder={`Value for ${variable}`}
        />
      ))}
    </Form>
  );
}
