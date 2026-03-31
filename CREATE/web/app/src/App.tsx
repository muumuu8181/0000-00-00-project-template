import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LogProvider, useLog } from './contexts/LogContext';
import { Login } from './components/Login';
import { StepTracker } from './components/StepTracker';
import { DebugPanel } from './components/DebugPanel';
import './index.css';

function AppContent() {
  const { user, loading, logout } = useAuth();
  const { log } = useLog();

  const handleLogout = async () => {
    log('Logging out...');
    await logout();
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1 className="app-title">👟 万歩計日々記録アプリ v1.0 (React)</h1>
        <p className="app-subtitle">毎日の歩数を記録・管理するアプリ</p>
      </div>

      {!user ? (
        <Login />
      ) : (
        <>
           <div className="user-info section-panel panel-M" style={{marginBottom: '10px'}}>
             <span>👤 ログイン中: {user.displayName}</span>
             <button className="logout-button" onClick={handleLogout} style={{marginLeft: '10px'}}>ログアウト</button>
           </div>
           <StepTracker />
        </>
      )}

      {/* Debug Panel is always rendered at the bottom */}
      <DebugPanel />
    </div>
  );
}

export default function App() {
  return (
    <LogProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LogProvider>
  );
}
