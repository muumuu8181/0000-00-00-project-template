import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LocalStorage } from '@raycast/api';
import { addTimezone, getStoredTimezones, removeTimezone } from '../src/utils/storage';
import { TimezoneConfig } from '../src/types';

const getItemSpy = vi.spyOn(LocalStorage, 'getItem');
const setItemSpy = vi.spyOn(LocalStorage, 'setItem');

describe('Storage Utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('gets empty list initially', async () => {
    // @ts-ignore - mockResolvedValue is correct for spy
    getItemSpy.mockResolvedValue(null);
    const result = await getStoredTimezones();
    expect(result).toEqual([]);
  });

  it('adds a timezone', async () => {
    // @ts-ignore
    getItemSpy.mockResolvedValue(null);
    const tz: TimezoneConfig = { id: '1', timezone: 'Asia/Tokyo' };
    await addTimezone(tz);

    expect(setItemSpy).toHaveBeenCalledWith(
      'configured-timezones',
      JSON.stringify([tz])
    );
  });

  it('does not add duplicate id', async () => {
    const tz: TimezoneConfig = { id: '1', timezone: 'Asia/Tokyo' };
    // @ts-ignore
    getItemSpy.mockResolvedValue(JSON.stringify([tz]));

    await addTimezone(tz);

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('removes a timezone', async () => {
    const tz1: TimezoneConfig = { id: '1', timezone: 'Asia/Tokyo' };
    const tz2: TimezoneConfig = { id: '2', timezone: 'Europe/London' };

    // @ts-ignore
    getItemSpy.mockResolvedValue(JSON.stringify([tz1, tz2]));

    await removeTimezone('1');

    expect(setItemSpy).toHaveBeenCalledWith(
      'configured-timezones',
      JSON.stringify([tz2])
    );
  });
});
