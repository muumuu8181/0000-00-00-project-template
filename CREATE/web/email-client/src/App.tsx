import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MailList } from './components/MailList';
import { MailDetail } from './components/MailDetail';
import { ComposeModal } from './components/ComposeModal';
import { Settings } from './components/Settings';
import { Settings as SettingsIcon } from 'lucide-react';

function App() {
  const [currentFolder, setCurrentFolder] = useState('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      <header style={{ padding: '10px', background: '#2563eb', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ margin: 0, fontSize: '1.2rem' }}>Email Client</h1>
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>v1.0</span>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={() => setIsSettingsOpen(true)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex' }} title="Settings">
            <SettingsIcon size={20} />
          </button>
          <button onClick={() => setIsComposeOpen(true)} style={{ background: 'white', color: '#2563eb', border: 'none', padding: '6px 12px', borderRadius: '4px', fontWeight: 600, cursor: 'pointer' }}>
            Compose
          </button>
        </div>
      </header>
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          activeFolder={currentFolder}
          onSelectFolder={(id: string) => {
            setCurrentFolder(id);
            setSelectedEmailId(null);
          }}
        />
        <MailList
          folderId={currentFolder}
          onSelectEmail={(id: number) => setSelectedEmailId(id)}
        />
        <MailDetail
          emailId={selectedEmailId}
        />
      </div>
      {isComposeOpen && <ComposeModal onClose={() => setIsComposeOpen(false)} />}
      {isSettingsOpen && <Settings onClose={() => setIsSettingsOpen(false)} />}
    </div>
  );
}

export default App;
