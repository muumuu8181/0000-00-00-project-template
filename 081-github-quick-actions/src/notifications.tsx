import { Action, ActionPanel, List, Icon } from '@raycast/api';
import { usePromise } from '@raycast/utils';
import { getNotifications, Notification } from './lib/github';

export default function Command() {
  const { isLoading, data } = usePromise(getNotifications, []);

  function getWebUrl(notif: Notification) {
    let url = notif.subject.url.replace('api.github.com/repos', 'github.com');
    if (notif.subject.type === 'PullRequest') {
      url = url.replace('/pulls/', '/pull/');
    }
    return url;
  }

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Filter notifications...">
      {data?.map((notif) => {
        const webUrl = getWebUrl(notif);
        return (
          <List.Item
            key={notif.id}
            icon={
              notif.unread
                ? {
                    source: Icon.Circle,
                    tintColor: { light: 'blue', dark: 'blue', adjustContrast: false },
                  }
                : Icon.CheckCircle
            }
            title={notif.subject.title}
            subtitle={notif.repository.full_name}
            accessories={[{ date: new Date(notif.updated_at), tooltip: notif.updated_at }]}
            actions={
              <ActionPanel>
                <Action.OpenInBrowser url={webUrl} title="Open Notification" />
                <Action.CopyToClipboard content={webUrl} title="Copy Link" />
              </ActionPanel>
            }
          />
        );
      })}
    </List>
  );
}
