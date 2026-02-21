import { Action, ActionPanel, List, useNavigation } from '@raycast/api';
import { getAllTimezones } from '../data/timezones';
import { addTimezone } from '../utils/storage';
import { TimezoneConfig } from '../types';

export default function AddTimezone({ onAdd }: { onAdd: () => void }) {
  const { pop } = useNavigation();
  const timezones = getAllTimezones();

  const handleAdd = async (tz: string) => {
    const newConfig: TimezoneConfig = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      timezone: tz,
    };
    await addTimezone(newConfig);
    onAdd();
    pop();
  };

  return (
    <List searchBarPlaceholder="Search timezone..." navigationTitle="Add Timezone">
      {timezones.map((tz) => (
        <List.Item
          key={tz}
          title={tz}
          actions={
            <ActionPanel>
              <Action title="Add Timezone" onAction={() => handleAdd(tz)} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
