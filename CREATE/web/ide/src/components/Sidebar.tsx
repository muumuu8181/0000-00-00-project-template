import React, { useState } from 'react';
import { FileCode, GitBranch, Terminal } from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  files: Record<string, any>;
  activeFile: string;
  onSelectFile: (filename: string) => void;
  onGitCommit: (message: string) => void;
  gitHistory: Array<{ hash: string; message: string }>;
}

export const Sidebar: React.FC<SidebarProps> = ({ files, activeFile, onSelectFile, onGitCommit, gitHistory }) => {
  const [commitMessage, setCommitMessage] = useState('');

  const handleCommit = () => {
    if (commitMessage.trim()) {
      onGitCommit(commitMessage);
      setCommitMessage('');
    }
  };

  return (
    <div className="sidebar">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Explorer</h2>
      </div>
      <ul className="file-list">
        {Object.keys(files).map((filename) => (
          <li
            key={filename}
            className={clsx('file-item', { active: activeFile === filename })}
            onClick={() => onSelectFile(filename)}
          >
            <FileCode size={16} />
            {filename}
          </li>
        ))}
      </ul>

      <div className="git-panel">
        <div className="flex items-center gap-2 mb-2">
          <GitBranch size={16} />
          <span className="font-bold text-gray-400">SOURCE CONTROL</span>
        </div>
        <input
          type="text"
          className="w-full bg-gray-800 text-white border border-gray-600 rounded p-1 mb-2 text-xs"
          placeholder="Message"
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
        />
        <button className="w-full text-xs" onClick={handleCommit}>Commit</button>

        <div className="mt-4">
          <h3 className="text-xs font-bold text-gray-500 mb-2">HISTORY</h3>
          <div className="git-history overflow-y-auto max-h-32">
            {gitHistory.map((commit, idx) => (
              <div key={idx} className="log-entry">
                <div className="text-xs text-blue-400">{commit.hash}</div>
                <div className="text-xs truncate">{commit.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
