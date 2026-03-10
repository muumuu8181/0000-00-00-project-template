export const STORAGE_KEYS = {
  TIMER_STATE: 'timer_state',
  BLOCK_LIST: 'block_list',
  SETTINGS: 'settings',
};

export const ALARM_NAMES = {
  POMODORO: 'pomodoro_timer',
};

export const DEFAULT_BLOCK_LIST = [
  'youtube.com',
  'twitter.com',
  'facebook.com',
  'instagram.com',
  'reddit.com',
  'tiktok.com',
];

export const DEFAULT_SETTINGS = {
  focusDuration: 25 * 60, // 25 minutes
  breakDuration: 5 * 60, // 5 minutes
  longBreakDuration: 15 * 60, // 15 minutes
};

export enum TimerStatus {
  IDLE = 'idle',
  RUNNING = 'running',
  PAUSED = 'paused',
  BREAK = 'break',
}
