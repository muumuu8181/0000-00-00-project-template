import React, { useState, useEffect } from 'react';
import NotificationManager from './NotificationManager';

const Timer = ({ onSessionComplete, workDuration = 25, shortBreakDuration = 5, longBreakDuration = 15 }) => {
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('pomodoro'); // pomodoro, shortBreak, longBreak
  const [notify, setNotify] = useState(false);

  // Update time when duration props change, but only if not active
  useEffect(() => {
    if (!isActive) {
      if (mode === 'pomodoro') setTimeLeft(workDuration * 60);
      else if (mode === 'shortBreak') setTimeLeft(shortBreakDuration * 60);
      else if (mode === 'longBreak') setTimeLeft(longBreakDuration * 60);
    }
  }, [workDuration, shortBreakDuration, longBreakDuration, mode, isActive]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setNotify(true);
      // Play sound
      const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audio.play().catch(e => console.log('Audio play failed', e));

      if (mode === 'pomodoro') {
        onSessionComplete(workDuration); // Pass duration
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, onSessionComplete, workDuration]);

  useEffect(() => {
    if (notify) {
      const timer = setTimeout(() => setNotify(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [notify]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (mode === 'pomodoro') setTimeLeft(workDuration * 60);
    else if (mode === 'shortBreak') setTimeLeft(shortBreakDuration * 60);
    else if (mode === 'longBreak') setTimeLeft(longBreakDuration * 60);
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    if (newMode === 'pomodoro') setTimeLeft(workDuration * 60);
    else if (newMode === 'shortBreak') setTimeLeft(shortBreakDuration * 60);
    else if (newMode === 'longBreak') setTimeLeft(longBreakDuration * 60);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getModeLabel = (m) => {
      switch(m) {
          case 'pomodoro': return 'ポモドーロ';
          case 'shortBreak': return '短い休憩';
          case 'longBreak': return '長い休憩';
          default: return m;
      }
  };

  return (
    <div className="timer-container" style={{ textAlign: 'center', margin: '20px 0', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <NotificationManager
        shouldNotify={notify}
        title="時間です！"
        body={`${mode === 'pomodoro' ? '作業' : '休憩'}が終了しました。`}
      />

      <div className="mode-buttons" style={{ marginBottom: '20px' }}>
        <button onClick={() => changeMode('pomodoro')} disabled={isActive} className={`mode-btn ${mode === 'pomodoro' ? 'active' : ''}`} style={{ margin: '0 5px', padding: '5px 10px', backgroundColor: mode === 'pomodoro' ? '#ff6347' : '#eee', color: mode === 'pomodoro' ? 'white' : 'black', border: 'none', borderRadius: '4px' }}>ポモドーロ</button>
        <button onClick={() => changeMode('shortBreak')} disabled={isActive} className={`mode-btn ${mode === 'shortBreak' ? 'active' : ''}`} style={{ margin: '0 5px', padding: '5px 10px', backgroundColor: mode === 'shortBreak' ? '#4caf50' : '#eee', color: mode === 'shortBreak' ? 'white' : 'black', border: 'none', borderRadius: '4px' }}>短い休憩</button>
        <button onClick={() => changeMode('longBreak')} disabled={isActive} className={`mode-btn ${mode === 'longBreak' ? 'active' : ''}`} style={{ margin: '0 5px', padding: '5px 10px', backgroundColor: mode === 'longBreak' ? '#2196f3' : '#eee', color: mode === 'longBreak' ? 'white' : 'black', border: 'none', borderRadius: '4px' }}>長い休憩</button>
      </div>

      <div className="timer-display" style={{ fontSize: '4rem', fontWeight: 'bold', margin: '20px 0' }}>
        {formatTime(timeLeft)}
      </div>

      <div className="controls">
        <button onClick={toggleTimer} style={{ padding: '10px 20px', fontSize: '1.2rem', margin: '0 10px', backgroundColor: isActive ? '#dc3545' : '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          {isActive ? '停止' : '開始'}
        </button>
        <button onClick={resetTimer} style={{ padding: '10px 20px', fontSize: '1.2rem', margin: '0 10px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          リセット
        </button>
      </div>
    </div>
  );
};

export default Timer;
