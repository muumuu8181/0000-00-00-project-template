import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

interface TerminalPanelProps {
  onMount: (terminal: Terminal) => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({ onMount }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!terminalRef.current || initialized.current) return;
    initialized.current = true;

    const term = new Terminal({
      cursorBlink: true,
      theme: {
        background: '#1e1e1e',
        foreground: '#cccccc',
      },
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    term.open(terminalRef.current);

    // Slight delay to ensure container has size
    setTimeout(() => {
      fitAddon.fit();
    }, 100);

    term.writeln('\x1b[1;32mWeb IDE Terminal Ready\x1b[0m');
    term.writeln('Python environment initializing...');

    onMount(term);

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, []);

  return <div className="terminal-container" ref={terminalRef} style={{ width: '100%', height: '100%' }} />;
};
