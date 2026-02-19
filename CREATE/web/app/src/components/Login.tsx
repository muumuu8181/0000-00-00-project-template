import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLog } from '../contexts/LogContext';

export function Login() {
  const { signInWithGoogle } = useAuth();
  const { log } = useLog();

  const handleLogin = async () => {
    try {
      log('🔐 Googleログイン開始...');
      await signInWithGoogle();
      log('✅ ログイン成功');
    } catch (error: any) {
      log(`❌ ログインエラー: ${error.message}`);
      alert('Login failed. Check logs.');
    }
  };

  return (
    <div className="auth-section" id="authSection">
      <h3>🔐 ログイン</h3>
      <p>Googleアカウントでログインしてデータを保存・同期できます</p>
      <button className="auth-button" onClick={handleLogin}>Googleでログイン</button>
    </div>
  );
}
