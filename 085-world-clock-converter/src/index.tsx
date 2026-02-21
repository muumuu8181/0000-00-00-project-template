import { Action, ActionPanel, List, showToast, Toast, Clipboard, confirmAlert, Alert, Icon } from '@raycast/api';
import { useEffect, useState } from 'react';
import { TimezoneConfig } from './types';
import { getStoredTimezones, removeTimezone } from './utils/storage';
import { formatTime, getTimezoneOffset, getTimezoneAbbr } from './utils/time';
import AddTimezone from './components/AddTimezone';

export default function Command() {
  const [timezones, setTimezones] = useState<TimezoneConfig[] | null>(null);
  const [now, setNow] = useState(new Date());

  const loadTimezones = async () => {
    const stored = await getStoredTimezones();
    setTimezones(stored);
  };

  useEffect(() => {
    loadTimezones();
    // Update time every second
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRemove = async (id: string) => {
    const confirm = await confirmAlert({
      title: 'Remove Timezone',
      message: 'Are you sure you want to remove this timezone?',
      primaryAction: {
        title: 'Remove',
        style: Alert.ActionStyle.Destructive,
      },
    });
    if (confirm) {
      await removeTimezone(id);
      await loadTimezones();
      showToast({ style: Toast.Style.Success, title: 'Removed timezone' });
    }
  };

  const handleCopy = (text: string) => {
    Clipboard.copy(text);
    showToast({ style: Toast.Style.Success, title: 'Copied to clipboard' });
  };

  // Common actions for all items
  const getActions = (tz?: TimezoneConfig) => (
    <ActionPanel>
      {tz && (
        <>
          <Action
            title="Copy Time"
            icon={Icon.CopyClipboard}
            onAction={() => {
              const timeStr = formatTime(now, tz.timezone, 'HH:mm');
              handleCopy(`${timeStr}`);
            }}
          />
          <Action
            title="Copy Full Date"
            icon={Icon.CopyClipboard}
            onAction={() => {
              const timeStr = formatTime(now, tz.timezone, 'yyyy-MM-dd HH:mm:ss');
              handleCopy(timeStr);
            }}
          />
        </>
      )}
      <Action.Push
        title="Add Timezone"
        icon={Icon.Plus}
        target={<AddTimezone onAdd={loadTimezones} />}
        shortcut={{ modifiers: ['cmd'], key: 'n' }}
      />
      {tz && (
        <Action
          title="Remove Timezone"
          icon={Icon.Trash}
          style={Action.Style.Destructive}
          onAction={() => handleRemove(tz.id)}
          shortcut={{ modifiers: ['ctrl'], key: 'x' }}
        />
      )}
    </ActionPanel>
  );

  return (
    <List searchBarPlaceholder="Filter clocks..." isLoading={timezones === null}>
      {timezones === null ? null : timezones.length === 0 ? (
        <List.EmptyView
          icon={Icon.Clock}
          title="No timezones configured"
          description="Add a timezone to get started"
          actions={
            <ActionPanel>
              <Action.Push title="Add Timezone" icon={Icon.Plus} target={<AddTimezone onAdd={loadTimezones} />} />
            </ActionPanel>
          }
        />
      ) : (
        timezones.map((tz) => {
          const timeStr = formatTime(now, tz.timezone, 'HH:mm');
          const dateStr = formatTime(now, tz.timezone, 'EEE, MMM d');
          const offset = getTimezoneOffset(tz.timezone, now);
          const abbr = getTimezoneAbbr(tz.timezone, now);

          return (
            <List.Item
              key={tz.id}
              title={timeStr} // Main focus: The time
              subtitle={`${dateStr} (${abbr})`}
              accessories={[{ text: tz.timezone }, { text: offset }]}
              actions={getActions(tz)}
            />
          );
        })
      )}
    </List>
  );
}
