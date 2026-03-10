import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getTimerState, setTimerState, TimerStatus } from '../src/lib/storage';

describe('Storage Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should get default timer state if empty', async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (global.chrome.storage.local.get as any).mockResolvedValue({});
    const state = await getTimerState();
    expect(state.status).toBe(TimerStatus.IDLE);
  });

  it('should set timer state', async () => {
    const state = { status: TimerStatus.RUNNING, startTime: 123, endTime: 456, remainingTime: 10, isBreak: false };
    await setTimerState(state);
    expect(global.chrome.storage.local.set).toHaveBeenCalledWith({ timer_state: state });
  });
});
