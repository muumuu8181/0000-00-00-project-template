
import React, { useState } from 'react';
import { VaultItem } from '../utils/storage';
import { AccountForm } from './AccountForm';
import { SecurityAudit } from './SecurityAudit';
import { PasswordGenerator } from './PasswordGenerator';

interface DashboardProps {
  vault: VaultItem[];
  decryptedPasswords: Record<number, string>;
  onAdd: (url: string, user: string, pass: string) => Promise<void>;
  onEdit: (id: number, url: string, user: string, pass: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  vault,
  decryptedPasswords,
  onAdd,
  onEdit,
  onDelete,
  onLogout
}) => {
  const [view, setView] = useState<'list' | 'add' | 'audit' | 'generator'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleCopy = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        alert('クリップボードにコピーしました');
    });
  };

  if (view === 'add' || editingId !== null) {
    const item = editingId ? vault.find(v => v.id === editingId) : undefined;
    const initialPass = item ? decryptedPasswords[item.id!] : '';

    return (
      <AccountForm
        onSave={async (u, user, p) => {
          if (editingId) await onEdit(editingId, u, user, p);
          else await onAdd(u, user, p);
          setView('list');
          setEditingId(null);
        }}
        initialUrl={item?.url}
        initialUsername={item?.username}
        initialPassword={initialPass}
        onCancel={() => {
          setView('list');
          setEditingId(null);
        }}
      />
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>保管庫 ({vault.length})</h2>
        <button onClick={onLogout} className="danger">ログアウト</button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button onClick={() => setView('list')} className={view === 'list' ? '' : 'secondary'}>一覧</button>
        <button onClick={() => setView('add')} className={view === 'add' ? '' : 'secondary'}>追加</button>
        <button onClick={() => setView('generator')} className={view === 'generator' ? '' : 'secondary'}>生成</button>
        <button onClick={() => setView('audit')} className={view === 'audit' ? '' : 'secondary'}>監査</button>
      </div>

      {view === 'generator' && <PasswordGenerator />}

      {view === 'audit' && <SecurityAudit vault={vault} decryptedPasswords={decryptedPasswords} />}

      {view === 'list' && (
        <div className="card">
          {vault.map(item => (
            <div key={item.id} className="password-list-item">
              <div>
                <strong>{item.url}</strong><br/>
                <span style={{ color: '#666', fontSize: '0.9em' }}>{item.username}</span>
              </div>
              <div>
                <button onClick={() => handleCopy(decryptedPasswords[item.id!] || '')} style={{ marginRight: '5px' }}>コピー</button>
                <button onClick={() => setEditingId(item.id!)} className="secondary" style={{ marginRight: '5px' }}>編集</button>
                <button onClick={() => onDelete(item.id!)} className="danger">削除</button>
              </div>
            </div>
          ))}
          {vault.length === 0 && <p>アカウントが登録されていません。</p>}
        </div>
      )}
    </div>
  );
};
