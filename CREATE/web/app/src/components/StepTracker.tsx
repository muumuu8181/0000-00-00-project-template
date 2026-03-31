import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLog } from '../contexts/LogContext';
import { database } from '../lib/firebase';
import { ref, push, onValue, remove, serverTimestamp } from 'firebase/database';

interface StepRecord {
  id: string;
  date: string;
  steps: number;
  memo: string;
  createdAt?: string;
}

export function StepTracker() {
  const { user } = useAuth();
  const { log } = useLog();
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [steps, setSteps] = useState<string>('');
  const [memo, setMemo] = useState<string>('');
  const [history, setHistory] = useState<StepRecord[]>([]);

  useEffect(() => {
    if (!user) return;

    log('Loading user step data...');
    const userRef = ref(database, `users/${user.uid}/step_records`);
    const unsubscribe = onValue(userRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const entries = Object.entries(data)
          .map(([key, value]: [string, any]) => ({ id: key, ...value }))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setHistory(entries);
        log(`📊 履歴読み込み完了: ${entries.length}件`);
      } else {
        setHistory([]);
        log('📊 履歴: データなし');
      }
    });

    return () => unsubscribe();
  }, [user]);

  const handleSave = async () => {
    if (!user) {
      log('❌ ログインが必要です');
      return;
    }
    if (!date || !steps) {
      log('❌ 日付と歩数を入力してください');
      alert('日付と歩数を入力してください');
      return;
    }

    try {
      log('💾 歩数データを保存中...');
      const now = new Date();
      const stepData = {
        date,
        steps: parseInt(steps),
        memo: memo || '',
        userEmail: user.email,
        timestamp: serverTimestamp(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };

      const userRef = ref(database, `users/${user.uid}/step_records`);
      await push(userRef, stepData);

      setSteps('');
      setMemo('');
      log(`✅ 保存完了: ${date} - ${steps}歩`);
    } catch (error: any) {
      log(`❌ 保存エラー: ${error.message}`);
      alert(`保存エラー: ${error.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm('この記録を削除しますか？')) return;

    try {
      log(`🗑️ 歩数データ削除中: ${id}`);
      const entryRef = ref(database, `users/${user.uid}/step_records/${id}`);
      await remove(entryRef);
      log(`✅ 削除完了: ${id}`);
    } catch (error: any) {
      log(`❌ 削除エラー: ${error.message}`);
    }
  };

  const exportHistory = () => {
    log('📤 履歴エクスポート開始...');
    const text = history.map(h => `${h.date}: ${h.steps}歩 ${h.memo ? '- ' + h.memo : ''}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `step-history-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    log('📤 履歴エクスポート完了');
  };

  return (
    <div className="section-panel panel-L">
      <div className="step-tracker-form">
        <div className="form-panel section-panel panel-M">
          <h3 style={{ marginTop: 0, marginBottom: '8px' }}>👟 歩数記録</h3>

          <div className="input-section">
            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>📅 日付:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: '100%', padding: '8px', border: '1px solid #ff0080', borderRadius: '5px' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>👣 歩数:</label>
              <input
                type="number"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder="例: 8000"
                min="0"
                max="100000"
                style={{ width: '100%', padding: '8px', border: '1px solid #ff0080', borderRadius: '5px' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>📝 メモ (任意):</label>
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="例: 公園を散歩、雨で室内運動"
                rows={3}
                style={{ width: '100%', padding: '8px', border: '1px solid #ff0080', borderRadius: '5px', resize: 'vertical' }}
              />
            </div>

            <button
              onClick={handleSave}
              style={{ background: '#00ff80', color: 'black', border: 'none', padding: '12px 24px', borderRadius: '5px', margin: '5px', width: '100%', fontWeight: 'bold' }}
            >
              💾 記録保存
            </button>
          </div>
        </div>

        <div className="history-container section-panel panel-M">
          <h3 style={{ marginTop: 0, marginBottom: '10px' }}>📊 歩数履歴</h3>

          <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ff0080', borderRadius: '5px', padding: '10px', background: '#f9f9f9' }}>
            {history.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#666' }}>まだ記録がありません</p>
            ) : (
              history.map(entry => (
                <div key={entry.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', borderBottom: '1px solid #eee', background: 'white', marginBottom: '5px', borderRadius: '3px' }}>
                  <span>{entry.date}: {entry.steps}歩 {entry.memo && `- ${entry.memo}`}</span>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    style={{ background: '#dc3545', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>

          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <button onClick={() => setHistory([...history]) /* Force refresh if needed */} style={{ background: '#0080ff', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '5px', margin: '5px' }}>🔄 履歴更新</button>
            <button onClick={exportHistory} style={{ background: '#ffff00', color: 'black', border: 'none', padding: '8px 16px', borderRadius: '5px', margin: '5px' }}>📤 履歴エクスポート</button>
          </div>
        </div>
      </div>
    </div>
  );
}
