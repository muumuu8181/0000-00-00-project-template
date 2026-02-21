import { Action, ActionPanel, Form, useNavigation } from '@raycast/api';
import { useForm, FormValidation } from '@raycast/utils';
import { Snippet, SnippetFormValues } from '../types';
import { extractVariables } from '../utils/template';

interface SnippetFormProps {
  initialValues?: Snippet;
  onSubmit: (values: SnippetFormValues) => void;
}

export function SnippetForm({ initialValues, onSubmit }: SnippetFormProps) {
  const { pop } = useNavigation();

  const { handleSubmit, itemProps } = useForm<SnippetFormValues>({
    initialValues: {
      title: initialValues?.title || '',
      content: initialValues?.content || '',
      tags: initialValues?.tags || [],
      variables: initialValues?.variables || [],
    },
    onSubmit: (values) => {
      const variables = extractVariables(values.content);
      onSubmit({ ...values, variables });
      pop();
    },
    validation: {
      title: FormValidation.Required,
      content: FormValidation.Required,
    },
  });

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title={initialValues ? 'Update Snippet' : 'Create Snippet'} onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField title="Title" placeholder="My Snippet" {...itemProps.title} />
      <Form.TextArea title="Content" placeholder="Snippet content..." enableMarkdown {...itemProps.content} />
      <Form.TagPicker title="Tags" placeholder="Select tags" {...itemProps.tags}>
        <Form.TagPicker.Item value="javascript" title="JavaScript" />
        <Form.TagPicker.Item value="typescript" title="TypeScript" />
        <Form.TagPicker.Item value="python" title="Python" />
        <Form.TagPicker.Item value="rust" title="Rust" />
        <Form.TagPicker.Item value="go" title="Go" />
        <Form.TagPicker.Item value="shell" title="Shell" />
        <Form.TagPicker.Item value="html" title="HTML" />
        <Form.TagPicker.Item value="css" title="CSS" />
        <Form.TagPicker.Item value="other" title="Other" />
      </Form.TagPicker>
    </Form>
  );
}
