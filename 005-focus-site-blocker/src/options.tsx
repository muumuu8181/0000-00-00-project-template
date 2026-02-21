import { useEffect, useState } from 'react';
import { getBlockList, getSettings, setBlockList as saveBlockList, setSettings as saveSettings, type Settings } from './lib/storage';
import './style.css';

function Options() {
  const [blockList, setBlockListState] = useState<string>('');
  const [settings, setSettingsState] = useState<Settings>({
    focusDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15,
  });
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    const loadData = async () => {
      const storedBlockList = await getBlockList();
      const storedSettings = await getSettings();

      setBlockListState(storedBlockList.join('\n'));
      setSettingsState({
        focusDuration: Math.floor(storedSettings.focusDuration / 60),
        breakDuration: Math.floor(storedSettings.breakDuration / 60),
        longBreakDuration: Math.floor(storedSettings.longBreakDuration / 60),
      });
    };
    loadData();
  }, []);

  const handleSave = async () => {
    try {
      const newBlockList = blockList.split('\n').map(s => s.trim()).filter(Boolean);
      const newSettings = {
        focusDuration: settings.focusDuration * 60,
        breakDuration: settings.breakDuration * 60,
        longBreakDuration: settings.longBreakDuration * 60,
      };

      await Promise.all([
        saveBlockList(newBlockList),
        saveSettings(newSettings),
      ]);

      setStatus('Settings saved!');
      setTimeout(() => setStatus(''), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setStatus('Failed to save settings.');
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl bg-white shadow-lg rounded-lg mt-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Focus Blocker Settings</h1>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Timer Settings (minutes)</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Focus Duration</label>
            <input
              type="number"
              value={settings.focusDuration}
              onChange={(e) => setSettingsState({ ...settings, focusDuration: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Break Duration</label>
            <input
              type="number"
              value={settings.breakDuration}
              onChange={(e) => setSettingsState({ ...settings, breakDuration: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Long Break Duration</label>
            <input
              type="number"
              value={settings.longBreakDuration}
              onChange={(e) => setSettingsState({ ...settings, longBreakDuration: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Blocked Websites</h2>
        <p className="text-sm text-gray-500 mb-2">Enter one domain per line (e.g., youtube.com)</p>
        <textarea
          value={blockList}
          onChange={(e) => setBlockListState(e.target.value)}
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
          placeholder="youtube.com&#10;twitter.com"
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors shadow-sm"
        >
          Save Changes
        </button>
        {status && (
          <span className={`text-sm font-medium ${status.includes('Failed') ? 'text-red-600' : 'text-green-600'}`}>
            {status}
          </span>
        )}
      </div>
    </div>
  );
}

export default Options;
