import React, { useState, useEffect } from 'react';
import { useLog } from '../contexts/LogContext';
import { useAuth } from '../contexts/AuthContext';

export function DebugPanel() {
  const { logs, clearLogs, log } = useLog();
  const { user } = useAuth();

  // Default to panel-mode on (as per original app body class)
  const [isPanelMode, setIsPanelMode] = useState(true);
  const [isGridMode, setIsGridMode] = useState(false);

  useEffect(() => {
    if (isPanelMode) {
      document.body.classList.add('panel-mode');
    } else {
      document.body.classList.remove('panel-mode');
    }
  }, [isPanelMode]);

  useEffect(() => {
    if (isGridMode) {
      document.body.classList.add('grid-mode');
    } else {
      document.body.classList.remove('grid-mode');
    }
  }, [isGridMode]);

  const copyLogs = () => {
    navigator.clipboard.writeText(logs.join('\n'));
    log('Logs copied to clipboard.');
  };

  return (
    <>
      {/* Toggle Buttons - Fixed Position via container */}
      <div style={{ position: 'fixed', top: '10px', right: '10px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'flex-end' }}>
        <button
          onClick={() => setIsPanelMode(!isPanelMode)}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '8px 15px',
            borderRadius: '5px',
            cursor: 'pointer',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
          }}
        >
          {isPanelMode ? '📊 Panels ON' : '📊 Panels OFF'}
        </button>
        <button
          onClick={() => setIsGridMode(!isGridMode)}
          style={{
            background: '#28a745',
            color: 'white',
            border: 'none',
            padding: '8px 15px',
            borderRadius: '5px',
            cursor: 'pointer',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
          }}
        >
          {isGridMode ? '⊞ Grid ON' : '⊞ Grid OFF'}
        </button>
      </div>

      {/* Debug Panel at bottom of container usually */}
      <div className="section-panel panel-L" style={{ marginTop: '20px', borderTop: '2px dashed #ccc' }}>
        <span className="panel-number">[Debug-L]</span>
        <h3>📋 App Logs
          <button
            onClick={copyLogs}
            style={{ background: '#28a745', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', marginLeft: '10px' }}
          >
            📋 Copy
          </button>
          <button
            onClick={clearLogs}
            style={{ background: '#dc3545', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', marginLeft: '5px' }}
          >
            🗑️ Clear
          </button>
        </h3>
        <div className="data-area" style={{ maxHeight: '150px', overflowY: 'auto', fontSize: '12px', whiteSpace: 'pre-wrap' }}>
          {logs.length === 0 ? <span style={{color: '#999'}}>No logs yet...</span> : logs.map((msg, i) => (
            <div key={i} style={{borderBottom: '1px solid #eee', padding: '2px 0'}}>{msg}</div>
          ))}
        </div>

        {/* Debug Info */}
        <div style={{ marginTop: '8px', textAlign: 'center', fontSize: '12px', color: '#666' }}>
             Template v0.42 (React) | User: {user ? user.email : 'None'} | Mode: {import.meta.env.MODE}
        </div>
      </div>
    </>
  );
}
