import { useEffect, useState } from 'react';
import { getSettings, getTimerState, TimerStatus, type TimerState } from './lib/storage';
import { calculateRemainingTime, formatTime } from './lib/timer';
import './style.css';

function Popup() {
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const [settings, setSettings] = useState({ focusDuration: 25 * 60, breakDuration: 5 * 60 });
  const [showChallenge, setShowChallenge] = useState(false);
  const [challengeInput, setChallengeInput] = useState('');
  const challengePhrase = "I give up";

  useEffect(() => {
    const fetchData = async () => {
      const [state, settingsData] = await Promise.all([
        getTimerState(),
        getSettings(),
      ]);
      setTimerState(state);
      setSettings(settingsData);
    };

    fetchData();
    const interval = setInterval(async () => {
      const state = await getTimerState();
      setTimerState(state);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!timerState) return <div className="flex items-center justify-center h-full">Loading...</div>;

  const isRunning = timerState.status === TimerStatus.RUNNING;

  // Calculate display time
  let displayTime = timerState.remainingTime;
  if (isRunning && timerState.endTime) {
    displayTime = calculateRemainingTime(timerState.endTime);
  }

  const handleStartFocus = async () => {
    await chrome.runtime.sendMessage({
      type: 'START_TIMER',
      payload: { duration: settings.focusDuration, isBreak: false },
    });
  };

  const handleStartBreak = async () => {
    await chrome.runtime.sendMessage({
      type: 'START_TIMER',
      payload: { duration: settings.breakDuration, isBreak: true },
    });
  };

  const handleStop = async () => {
    await chrome.runtime.sendMessage({ type: 'STOP_TIMER' });
    setShowChallenge(false);
    setChallengeInput('');
  };

  const handleStopRequest = () => {
    if (timerState?.isBreak) {
      handleStop();
    } else {
      setShowChallenge(true);
    }
  };

  const openOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  if (showChallenge) {
    return (
      <div className="w-full h-full bg-slate-50 flex flex-col p-6 font-sans text-slate-800 items-center justify-center">
        <h2 className="text-xl font-bold text-red-600 mb-4">Wait!</h2>
        <p className="text-center mb-4 text-slate-600">
          Giving up already? Type <strong>&quot;{challengePhrase}&quot;</strong> to stop the timer.
        </p>
        <input
          type="text"
          value={challengeInput}
          onChange={(e) => setChallengeInput(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-red-500"
          placeholder={challengePhrase}
        />
        <div className="flex gap-2 w-full">
          <button
            onClick={() => setShowChallenge(false)}
            className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleStop}
            disabled={challengeInput !== challengePhrase}
            className={`flex-1 py-2 text-white rounded-lg transition-colors ${
              challengeInput === challengePhrase ? 'bg-red-600 hover:bg-red-700' : 'bg-red-300 cursor-not-allowed'
            }`}
          >
            Stop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-slate-50 flex flex-col p-6 font-sans text-slate-800">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-xl font-bold text-slate-700">Focus Blocker</h1>
        <button
          onClick={openOptions}
          className="p-2 rounded-full hover:bg-slate-200 transition-colors"
          aria-label="Settings"
        >
          ⚙️
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center">
        <div className={`text-6xl font-mono font-bold mb-8 ${timerState.isBreak ? 'text-green-600' : 'text-indigo-600'}`}>
          {formatTime(displayTime)}
        </div>

        <div className="text-lg mb-8 font-medium text-slate-500">
          {isRunning
            ? (timerState.isBreak ? 'Break Time' : 'Focus Session')
            : 'Ready to start?'}
        </div>

        <div className="flex flex-col gap-4 w-full max-w-xs">
          {!isRunning ? (
            <>
              <button
                onClick={handleStartFocus}
                className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow transition-colors"
              >
                Start Focus ({Math.floor(settings.focusDuration / 60)}m)
              </button>
              <button
                onClick={handleStartBreak}
                className="w-full py-3 px-6 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold shadow transition-colors"
              >
                Start Break ({Math.floor(settings.breakDuration / 60)}m)
              </button>
            </>
          ) : (
            <button
              onClick={handleStopRequest}
              className="w-full py-3 px-6 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold shadow transition-colors"
            >
              Stop Timer
            </button>
          )}
        </div>
      </main>

      <footer className="mt-8 text-center text-xs text-slate-400">
        {timerState.isBreak ? "Relax and recharge." : "Stay focused. You got this."}
      </footer>
    </div>
  );
}

export default Popup;
