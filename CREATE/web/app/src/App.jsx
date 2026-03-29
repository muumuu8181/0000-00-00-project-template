import React, { useState, useEffect } from 'react';
import { auth, database } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { ref, push } from 'firebase/database';
import Timer from './components/Timer';
import Tasks from './components/Tasks';
import Settings from './components/Settings';
import Stats from './components/Stats';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [settings, setSettings] = useState({
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSessionComplete = (duration) => {
    if (user) {
        const sessionsRef = ref(database, `users/${user.uid}/sessions`);
        push(sessionsRef, {
            completedAt: new Date().toISOString(),
            duration: duration,
            taskId: activeTaskId || null
        });
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>読み込み中...</div>;

  return (
    <div className="container" style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <h1 style={{ margin: 0, color: '#ff6347' }}>🍅 ポモドーロタイマー</h1>
        <div>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 'bold' }}>{user.displayName}</span>
              <button onClick={handleLogout} style={{ padding: '5px 10px', cursor: 'pointer', border: '1px solid #ccc', borderRadius: '4px', background: 'white' }}>ログアウト</button>
            </div>
          ) : (
            <button onClick={handleLogin} style={{ padding: '8px 16px', cursor: 'pointer', backgroundColor: '#4285f4', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>Googleでログイン</button>
          )}
        </div>
      </header>

      <main>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Timer
                onSessionComplete={handleSessionComplete}
                workDuration={settings.workDuration}
                shortBreakDuration={settings.shortBreakDuration}
                longBreakDuration={settings.longBreakDuration}
            />

            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <Tasks user={user} onSelectTask={setActiveTaskId} activeTaskId={activeTaskId} />
                    <Settings currentSettings={settings} onSave={setSettings} />
                </div>
                <div>
                    <Stats user={user} />
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}

export default App;
