import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface LogContextType {
  logs: string[];
  log: (message: string) => void;
  clearLogs: () => void;
}

const LogContext = createContext<LogContextType | undefined>(undefined);

export function LogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<string[]>([]);

  const log = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
    console.log(`[Log] ${message}`);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  // Log initial startup
  useEffect(() => {
    log('App initialized.');
  }, []);

  return (
    <LogContext.Provider value={{ logs, log, clearLogs }}>
      {children}
    </LogContext.Provider>
  );
}

export function useLog() {
  const context = useContext(LogContext);
  if (context === undefined) {
    throw new Error('useLog must be used within a LogProvider');
  }
  return context;
}
