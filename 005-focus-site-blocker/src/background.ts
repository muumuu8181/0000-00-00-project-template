import { updateBlockRules } from './lib/blocker';
import { ALARM_NAMES, TimerStatus } from './lib/constants';
import { getTimerState, setTimerState } from './lib/storage';

const handleTimerCompletion = async () => {
  const state = await getTimerState();

  // Timer finished
  await setTimerState({
    ...state,
    status: TimerStatus.IDLE,
    remainingTime: 0,
    startTime: null,
    endTime: null,
  });

  // Disable blocking if it was a focus session
  if (!state.isBreak) {
    await updateBlockRules(false);
  }

  // Show notification
  const iconDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  chrome.notifications.create({
    type: 'basic',
    iconUrl: iconDataUrl,
    title: state.isBreak ? 'Break Over!' : 'Focus Session Complete!',
    message: state.isBreak ? 'Time to get back to work.' : 'Great job! Take a break.',
    priority: 2,
  });
};

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAMES.POMODORO) {
    await handleTimerCompletion();
  }
});

// Message handling from Popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'START_TIMER') {
        const { duration, isBreak } = message.payload;
        const now = Date.now();
        const endTime = now + duration * 1000;

        await setTimerState({
          status: TimerStatus.RUNNING,
          startTime: now,
          endTime: endTime,
          remainingTime: duration,
          isBreak: isBreak,
        });

        // Set alarm for end time
        await chrome.alarms.create(ALARM_NAMES.POMODORO, { when: endTime });

        // Enable blocking if it's a focus session
        if (!isBreak) {
          await updateBlockRules(true);
        } else {
          await updateBlockRules(false); // Ensure unblocked during break
        }

        sendResponse({ success: true });
      } else if (message.type === 'STOP_TIMER') {
        const state = await getTimerState();
        await setTimerState({
          ...state,
          status: TimerStatus.IDLE,
          startTime: null,
          endTime: null,
          remainingTime: 0, // Or keep remaining? usually stop resets.
        });

        await chrome.alarms.clear(ALARM_NAMES.POMODORO);
        await updateBlockRules(false);

        sendResponse({ success: true });
      } else if (message.type === 'GET_STATUS') {
        const state = await getTimerState();
        sendResponse(state);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: (error as Error).message });
    }
  })();
  return true; // Keep channel open for async response
});
