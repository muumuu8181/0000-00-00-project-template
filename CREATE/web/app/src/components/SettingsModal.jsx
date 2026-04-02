import React, { useState, useEffect } from 'react';

const SettingsModal = ({ isOpen, onClose, onSave, initialSettings }) => {
  const [settings, setSettings] = useState({
    googleApiKey: '',
    googleCalendarId: '',
    timeZone: 'local'
  });

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  }, [initialSettings]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>カレンダー設定</h3>
        <div className="form-group">
            <label>Google API Key:</label>
            <input
              type="text"
              value={settings.googleApiKey || ''}
              onChange={e => setSettings({...settings, googleApiKey: e.target.value})}
              placeholder="API Keyを入力..."
            />
        </div>
        <div className="form-group">
            <label>Google Calendar ID:</label>
            <input
              type="text"
              value={settings.googleCalendarId || ''}
              onChange={e => setSettings({...settings, googleCalendarId: e.target.value})}
              placeholder="xxxxxxxx@group.calendar.google.com"
            />
            <small style={{display: 'block', marginTop: '5px', color: '#666', fontSize: '0.8em'}}>
                ※Googleカレンダー設定でカレンダーIDを確認し、カレンダーを「一般公開」にする必要があります。
            </small>
        </div>

        <div className="form-group">
            <label>タイムゾーン:</label>
            <select
              value={settings.timeZone}
              onChange={e => setSettings({...settings, timeZone: e.target.value})}
            >
                <option value="local">ローカル ({Intl.DateTimeFormat().resolvedOptions().timeZone})</option>
                <option value="Asia/Tokyo">日本標準時 (JST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">ニューヨーク (EST/EDT)</option>
            </select>
        </div>

        <div className="modal-actions">
            <button onClick={() => onSave(settings)} className="save-btn">設定を保存</button>
            <button onClick={onClose} className="cancel-btn">閉じる</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
