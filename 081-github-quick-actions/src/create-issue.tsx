import { Action, ActionPanel, Form, showToast, Toast, useNavigation } from '@raycast/api';
import { useState } from 'react';
import { createIssue } from './lib/github';

interface FormValues {
  repo: string;
  title: string;
  description: string;
}

export default function Command() {
  const { pop } = useNavigation();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(values: FormValues) {
    setIsLoading(true);
    try {
      const { repo, title, description } = values;
      if (!repo.includes('/')) {
        throw new Error("Repository must be in format 'owner/repo'");
      }
      const [owner, repoName] = repo.split('/');

      await createIssue(owner, repoName, title, description);

      await showToast({
        style: Toast.Style.Success,
        title: 'Issue Created',
        message: `Opened issue in ${owner}/${repoName}`,
      });

      pop(); // Go back
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: 'Failed to create issue',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Create Issue" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="repo" title="Repository" placeholder="owner/repo" autoFocus />
      <Form.TextField id="title" title="Title" placeholder="Issue title" />
      <Form.TextArea id="description" title="Description" placeholder="Issue description" />
    </Form>
  );
}
