import { Action, ActionPanel, Form, useNavigation, showToast, Toast, Clipboard } from '@raycast/api';
import { useForm } from '@raycast/utils';
import { Snippet } from '../types';
import { fillTemplate } from '../utils/template';

interface SnippetInsertFormProps {
  snippet: Snippet;
  action: 'copy' | 'paste';
}

export function SnippetInsertForm({ snippet, action }: SnippetInsertFormProps) {
  const { pop } = useNavigation();

  const initialValues = snippet.variables.reduce((acc, v) => ({ ...acc, [v]: '' }), {} as Record<string, string>);

  const { handleSubmit, itemProps } = useForm<Record<string, string>>({
    initialValues,
    onSubmit: async (values) => {
      try {
        const filled = fillTemplate(snippet.content, values);
        if (action === 'copy') {
          await Clipboard.copy(filled);
          await showToast({ style: Toast.Style.Success, title: 'Copied to clipboard' });
        } else {
          await Clipboard.paste(filled);
          await showToast({ style: Toast.Style.Success, title: 'Pasted to active app' });
        }
        pop();
      } catch (error) {
        await showToast({ style: Toast.Style.Failure, title: 'Action failed' });
      }
    },
  });

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title={action === 'copy' ? 'Copy' : 'Paste'} onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      {snippet.variables.map((variable) => (
        <Form.TextField
          key={variable}
          title={variable}
          placeholder={`Value for ${variable}`}
          {...itemProps[variable]}
        />
      ))}
    </Form>
  );
}
