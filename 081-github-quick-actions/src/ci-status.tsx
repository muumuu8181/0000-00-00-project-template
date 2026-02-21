import { Action, ActionPanel, List } from '@raycast/api';
import { usePromise } from '@raycast/utils';
import { useState } from 'react';
import { searchRepositories, getWorkflowRuns, Repository } from './lib/github';

interface WorkflowListProps {
  repo: Repository;
}

function WorkflowList({ repo }: WorkflowListProps) {
  const { isLoading, data } = usePromise(() => getWorkflowRuns(repo.owner.login, repo.name), []);

  return (
    <List isLoading={isLoading} navigationTitle={`CI Status: ${repo.full_name}`}>
      {data?.map((run) => (
        <List.Item
          key={run.id}
          title={run.name || 'Workflow'}
          subtitle={run.status || ''}
          accessories={[{ text: run.conclusion || 'in_progress' }]}
          actions={
            <ActionPanel>
              <Action.OpenInBrowser url={run.html_url} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

export default function Command() {
  const [searchText, setSearchText] = useState('');
  const { isLoading, data } = usePromise(searchRepositories, [searchText], {
    execute: !!searchText,
  });

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search repository to check CI..."
      throttle
    >
      {data?.map((repo) => (
        <List.Item
          key={repo.id}
          title={repo.full_name}
          actions={
            <ActionPanel>
              <Action.Push title="View CI Status" target={<WorkflowList repo={repo} />} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
