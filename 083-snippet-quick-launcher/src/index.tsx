import { Action, ActionPanel, List, showToast, Toast } from '@raycast/api';
import { usePromise } from '@raycast/utils';
import { getSnippets, deleteSnippet, addSnippet } from './utils/storage';
import { SnippetForm } from './components/SnippetForm';
import { SnippetInsertForm } from './components/SnippetInsertForm';
import { v4 as uuidv4 } from 'uuid';

export default function Command() {
  const {
    isLoading,
    data: snippets,
    revalidate,
  } = usePromise(getSnippets, [], {
    onData: (data) => console.log('Snippets loaded', data.length),
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteSnippet(id);
      await showToast({ style: Toast.Style.Success, title: 'Snippet deleted' });
      revalidate();
    } catch (error) {
      await showToast({ style: Toast.Style.Failure, title: 'Failed to delete snippet' });
    }
  };

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search snippets...">
      {snippets?.map((snippet) => (
        <List.Item
          key={snippet.id}
          title={snippet.title}
          subtitle={snippet.tags.join(', ')}
          accessories={[{ text: snippet.variables.length > 0 ? `${snippet.variables.length} vars` : undefined }]}
          actions={
            <ActionPanel>
              {snippet.variables.length > 0 ? (
                <>
                  <Action.Push
                    title="Paste with Variables"
                    target={<SnippetInsertForm snippet={snippet} action="paste" />}
                  />
                  <Action.Push
                    title="Copy with Variables"
                    target={<SnippetInsertForm snippet={snippet} action="copy" />}
                  />
                </>
              ) : (
                <>
                  <Action.Paste title="Paste" content={snippet.content} />
                  <Action.CopyToClipboard title="Copy Content" content={snippet.content} />
                </>
              )}
              <Action.Push
                title="Edit Snippet"
                target={
                  <SnippetForm
                    initialValues={snippet}
                    onSubmit={async (values) => {
                      await addSnippet({
                        ...values,
                        id: snippet.id,
                        createdAt: snippet.createdAt,
                        updatedAt: Date.now(),
                      });
                      await showToast({ style: Toast.Style.Success, title: 'Snippet Updated' });
                      revalidate();
                    }}
                  />
                }
              />
              <Action
                title="Delete Snippet"
                style={Action.Style.Destructive}
                onAction={() => handleDelete(snippet.id)}
              />
              <Action.Push
                title="Create New Snippet"
                target={
                  <SnippetForm
                    onSubmit={async (values) => {
                      const id = uuidv4();
                      await addSnippet({ ...values, id, createdAt: Date.now(), updatedAt: Date.now() });
                      await showToast({ style: Toast.Style.Success, title: 'Snippet Created' });
                      revalidate();
                    }}
                  />
                }
                shortcut={{ modifiers: ['cmd'], key: 'n' }}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
