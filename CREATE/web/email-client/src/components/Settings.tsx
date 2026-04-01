import React, { useEffect, useState } from 'react';
import { getDB } from '../lib/db';
import { X, Save } from 'lucide-react';

interface SettingsProps {
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const [signature, setSignature] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const db = await getDB();
      const setting = await db.get('settings', 'signature');
      if (setting) {
        setSignature(setting.value);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    const db = await getDB();
    await db.put('settings', { key: 'signature', value: signature });
    setLoading(false);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{ background: 'white', width: '500px', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '18px' }}>Settings</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label style={{ fontWeight: 600 }}>Email Signature</label>
          <textarea
            placeholder="Enter your signature..."
            value={signature}
            onChange={e => setSignature(e.target.value)}
            style={{ height: '100px', padding: '8px', border: '1px solid #d1d5db', borderRadius: '4px', resize: 'vertical' }}
          />
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={handleSave} disabled={loading} style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            <Save size={16} style={{ marginRight: '6px' }} /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
