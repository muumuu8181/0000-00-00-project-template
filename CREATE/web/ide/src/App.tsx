import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { TerminalPanel } from './components/Terminal';
import { Terminal } from 'xterm';
import { fileSystem, File } from './services/FileSystem';
import { executionService } from './services/ExecutionService';
import { gitService, Commit } from './services/GitService';
import { treeSitterService } from './services/TreeSitterService';

function App() {
  const [activeFileName, setActiveFileName] = useState('main.py');
  const [files, setFiles] = useState<Record<string, File>>(fileSystem.getFiles());
  const [terminal, setTerminal] = useState<Terminal | null>(null);
  const [gitHistory, setGitHistory] = useState<Commit[]>([]);
  const terminalRef = useRef<Terminal | null>(null);

  useEffect(() => {
    // Initialize services
    const init = async () => {
      await treeSitterService.init();
    };
    init();
  }, []);

  useEffect(() => {
    if (terminal) {
      terminalRef.current = terminal;
      executionService.init((text) => {
        // Ensure newlines are handled correctly for xterm
        const formattedText = text.replace(/\n/g, '\r\n');
        terminal.write(formattedText);
      });
    }
  }, [terminal]);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      fileSystem.saveFile(activeFileName, value);
      setFiles({ ...fileSystem.getFiles() }); // Force update to reflect changes if needed

      // Parse with Tree-sitter
      const tree = treeSitterService.parse(value);
      if (tree && terminalRef.current) {
        if (tree.rootNode.hasError()) {
           // Optional: feedback
        }
      }
    }
  };

  const handleRun = async () => {
    if (!terminalRef.current) return;
    const file = files[activeFileName];

    terminalRef.current.writeln('\r\n-----------------------------------');
    terminalRef.current.writeln(`Running ${activeFileName}...`);

    if (file.language === 'python') {
      await executionService.run(file.content);
    } else {
      terminalRef.current.writeln('Only Python execution is supported in this environment.');
    }
  };

  const handleGitCommit = (message: string) => {
    const commit = gitService.commit(message);
    setGitHistory([...gitService.getHistory()]);
    if (terminalRef.current) {
      terminalRef.current.writeln(`\r\n\x1b[34m[Git] Commit ${commit.hash}: ${commit.message}\x1b[0m`);
    }
  };

  return (
    <div className="ide-container">
      <Sidebar
        files={files}
        activeFile={activeFileName}
        onSelectFile={setActiveFileName}
        onGitCommit={handleGitCommit}
        gitHistory={gitHistory}
      />
      <div className="main-content">
        <div className="toolbar">
          <button onClick={handleRun} title="Run Code">Run ▶</button>
          <span className="text-sm text-gray-400 font-mono">{activeFileName}</span>
           <span className="text-xs text-gray-500 ml-auto mr-4 uppercase tracking-wider">
             {files[activeFileName]?.language}
           </span>
        </div>
        <div className="editor-container">
          <Editor
            content={files[activeFileName]?.content || ''}
            language={files[activeFileName]?.language || 'plaintext'}
            onChange={handleEditorChange}
          />
        </div>
        <div style={{ height: '250px' }}>
          <TerminalPanel onMount={setTerminal} />
        </div>
      </div>
    </div>
  );
}

export default App;
