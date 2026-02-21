import { LocalStorage } from '@raycast/api';
import { TimezoneConfig } from '../types';

const KEY = 'configured-timezones';

export const getStoredTimezones = async (): Promise<TimezoneConfig[]> => {
  const item = await LocalStorage.getItem<string>(KEY);
  if (!item) {
    return [];
  }
  try {
    return JSON.parse(item) as TimezoneConfig[];
  } catch (e) {
    console.error('Failed to parse timezones', e);
    return [];
  }
};

export const saveTimezones = async (timezones: TimezoneConfig[]): Promise<void> => {
  await LocalStorage.setItem(KEY, JSON.stringify(timezones));
};

export const addTimezone = async (timezone: TimezoneConfig): Promise<void> => {
  const current = await getStoredTimezones();
  // simple deduplication by ID
  if (current.some((t) => t.id === timezone.id)) {
    return;
  }
  await saveTimezones([...current, timezone]);
};

export const removeTimezone = async (id: string): Promise<void> => {
  const current = await getStoredTimezones();
  const updated = current.filter((t) => t.id !== id);
  await saveTimezones(updated);
};
