import React from 'react';
import { Inbox, Send, Archive, Trash2, FilePen, Folder } from 'lucide-react';

interface SidebarProps {
  activeFolder: string;
  onSelectFolder: (id: string) => void;
}

const FOLDERS = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'sent', label: 'Sent', icon: Send },
  { id: 'drafts', label: 'Drafts', icon: FilePen },
  { id: 'trash', label: 'Trash', icon: Trash2 },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeFolder, onSelectFolder }) => {
  return (
    <div style={{ width: '250px', background: '#f9fafb', borderRight: '1px solid #e5e7eb', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <nav style={{ flex: 1, padding: '16px' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {FOLDERS.map((folder) => {
            const Icon = folder.icon;
            const isActive = activeFolder === folder.id;
            return (
              <li key={folder.id} style={{ marginBottom: '4px' }}>
                <button
                  onClick={() => onSelectFolder(folder.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    background: isActive ? '#e5e7eb' : 'transparent',
                    color: isActive ? '#111827' : '#4b5563',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  <Icon size={18} style={{ marginRight: '12px' }} />
                  {folder.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};
