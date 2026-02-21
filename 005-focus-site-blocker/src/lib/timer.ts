import { TimerState } from './storage';
import { TimerStatus } from './constants';

export const calculateRemainingTime = (endTime: number): number => {
  const now = Date.now();
  return Math.max(0, Math.floor((endTime - now) / 1000));
};

export const createTimerState = (
  status: TimerStatus,
  duration: number,
  isBreak: boolean = false
): TimerState => {
  const now = Date.now();
  return {
    status,
    startTime: now,
    endTime: now + duration * 1000,
    remainingTime: duration,
    isBreak,
  };
};

export const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};
