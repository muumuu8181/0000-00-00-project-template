import { Action, ActionPanel, List } from '@raycast/api';
import { usePromise } from '@raycast/utils';
import { useState } from 'react';
import { searchRepositories } from './lib/github';

export default function Command() {
  const [searchText, setSearchText] = useState('');
  const { isLoading, data } = usePromise(searchRepositories, [searchText], {
    execute: !!searchText,
  });

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search repositories..."
      throttle
    >
      {data?.map((repo) => (
        <List.Item
          key={repo.id}
          title={repo.full_name}
          subtitle={repo.description || ''}
          actions={
            <ActionPanel>
              <Action.OpenInBrowser url={repo.html_url} />
              <Action.CopyToClipboard content={repo.html_url} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
