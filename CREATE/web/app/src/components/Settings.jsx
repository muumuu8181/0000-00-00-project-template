import React, { useState, useEffect } from 'react';

const Settings = ({ currentSettings, onSave }) => {
  const [work, setWork] = useState(currentSettings.workDuration);
  const [shortBreak, setShortBreak] = useState(currentSettings.shortBreakDuration);
  const [longBreak, setLongBreak] = useState(currentSettings.longBreakDuration);

  useEffect(() => {
      setWork(currentSettings.workDuration);
      setShortBreak(currentSettings.shortBreakDuration);
      setLongBreak(currentSettings.longBreakDuration);
  }, [currentSettings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      workDuration: parseInt(work),
      shortBreakDuration: parseInt(shortBreak),
      longBreakDuration: parseInt(longBreak)
    });
  };

  return (
    <div className="settings-container" style={{ margin: '20px 0', padding: '15px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
      <h3>設定 (分)</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>作業時間:</label>
          <input type="number" value={work} onChange={(e) => setWork(e.target.value)} min="1" max="60" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>短い休憩:</label>
          <input type="number" value={shortBreak} onChange={(e) => setShortBreak(e.target.value)} min="1" max="60" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>長い休憩:</label>
          <input type="number" value={longBreak} onChange={(e) => setLongBreak(e.target.value)} min="1" max="60" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
        </div>
        <button type="submit" style={{ backgroundColor: '#28a745', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%', fontSize: '1rem' }}>設定を保存</button>
      </form>
    </div>
  );
};

export default Settings;
