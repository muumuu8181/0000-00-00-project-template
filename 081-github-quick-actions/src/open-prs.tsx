import { Action, ActionPanel, List, showToast, Toast } from '@raycast/api';
import { useEffect, useState } from 'react';
import { getMyPullRequests, PullRequest } from './lib/github';

export default function Command() {
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPRs() {
      try {
        const items = await getMyPullRequests();
        setPrs(items);
      } catch (error) {
        await showToast({
          style: Toast.Style.Failure,
          title: 'Failed to fetch PRs',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchPRs();
  }, []);

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Filter PRs...">
      {prs.map((pr) => {
        // Extract owner/repo from repository_url
        // URL format: https://api.github.com/repos/owner/repo
        const repoName = pr.repository_url.split('/').slice(-2).join('/');

        return (
          <List.Item
            key={pr.id}
            title={pr.title}
            subtitle={`#${pr.number} in ${repoName}`}
            accessories={[
              { text: pr.state, tooltip: `State: ${pr.state}` },
              { text: new Date(pr.created_at).toLocaleDateString(), tooltip: 'Created at' },
            ]}
            actions={
              <ActionPanel>
                <Action.OpenInBrowser url={pr.html_url} />
                <Action.CopyToClipboard content={pr.html_url} title="Copy URL" />
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}
