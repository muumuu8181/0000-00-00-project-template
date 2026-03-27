import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

const Timer = () => {
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isActive, setIsActive] = useState(false);
  const [initialTime, setInitialTime] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      // Play a sound or alert
      alert("Timer Finished!");
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleStart = () => {
    if (timeLeft === 0) {
        const total = (parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0);
        if (total === 0) return;
        setTimeLeft(total);
        setInitialTime(total);
    }
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(0);
    setInitialTime(0);
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = initialTime > 0 ? ((initialTime - timeLeft) / initialTime) * 100 : 0;

  return (
    <div className="timer-container">
      <h2>Cooking Timer</h2>

      <div className="timer-display">
        <div className="time">{formatTime(timeLeft > 0 ? timeLeft : ((parseInt(minutes) || 0) * 60 + (parseInt(seconds) || 0)))}</div>
        <div className="progress-bar">
          <div className="progress" style={{width: `${100 - progress}%`}}></div>
        </div>
      </div>

      <div className="timer-controls">
        {!isActive ? (
          <button onClick={handleStart} className="btn btn-primary btn-large">
            <Play className="icon" /> Start
          </button>
        ) : (
          <button onClick={handlePause} className="btn btn-warning btn-large">
            <Pause className="icon" /> Pause
          </button>
        )}
        <button onClick={handleReset} className="btn btn-secondary btn-large">
          <RotateCcw className="icon" /> Reset
        </button>
      </div>

      <div className="timer-inputs" style={{opacity: isActive ? 0.5 : 1, pointerEvents: isActive ? 'none' : 'auto'}}>
        <div className="input-group">
          <label>Minutes</label>
          <input
            type="number"
            value={minutes}
            onChange={e => {
                const val = Math.max(0, parseInt(e.target.value) || 0);
                setMinutes(val);
                if (!isActive && timeLeft === 0) setTimeLeft(0); // Clear current
            }}
            min="0"
          />
        </div>
        <div className="input-group">
          <label>Seconds</label>
          <input
            type="number"
            value={seconds}
            onChange={e => {
                const val = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                setSeconds(val);
                if (!isActive && timeLeft === 0) setTimeLeft(0);
            }}
            min="0"
            max="59"
          />
        </div>
      </div>
    </div>
  );
};

export default Timer;
