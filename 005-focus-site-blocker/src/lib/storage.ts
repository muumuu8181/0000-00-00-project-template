import { DEFAULT_BLOCK_LIST, DEFAULT_SETTINGS, STORAGE_KEYS, TimerStatus } from './constants';

export { TimerStatus };

export interface TimerState {
  status: TimerStatus;
  startTime: number | null;
  endTime: number | null;
  remainingTime: number; // in seconds
  isBreak: boolean;
}

export interface Settings {
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
}

export const getTimerState = async (): Promise<TimerState> => {
  const result = await chrome.storage.local.get(STORAGE_KEYS.TIMER_STATE);
  return result[STORAGE_KEYS.TIMER_STATE] || {
    status: TimerStatus.IDLE,
    startTime: null,
    endTime: null,
    remainingTime: DEFAULT_SETTINGS.focusDuration,
    isBreak: false,
  };
};

export const setTimerState = async (state: TimerState): Promise<void> => {
  await chrome.storage.local.set({ [STORAGE_KEYS.TIMER_STATE]: state });
};

export const getBlockList = async (): Promise<string[]> => {
  const result = await chrome.storage.local.get(STORAGE_KEYS.BLOCK_LIST);
  return result[STORAGE_KEYS.BLOCK_LIST] || DEFAULT_BLOCK_LIST;
};

export const setBlockList = async (list: string[]): Promise<void> => {
  await chrome.storage.local.set({ [STORAGE_KEYS.BLOCK_LIST]: list });
};

export const getSettings = async (): Promise<Settings> => {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
  return result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS;
};

export const setSettings = async (settings: Settings): Promise<void> => {
  await chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings });
};
