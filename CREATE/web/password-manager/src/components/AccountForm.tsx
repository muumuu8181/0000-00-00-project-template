
import React, { useState } from 'react';
import { generateRandomPassword } from '../utils/crypto';

interface AccountFormProps {
  onSave: (url: string, username: string, password: string) => Promise<void>;
  initialUrl?: string;
  initialUsername?: string;
  initialPassword?: string;
  onCancel: () => void;
}

export const AccountForm: React.FC<AccountFormProps> = ({
  onSave,
  initialUrl = '',
  initialUsername = '',
  initialPassword = '',
  onCancel
}) => {
  const [url, setUrl] = useState(initialUrl);
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState(initialPassword);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(url, username, password);
  };

  const generate = () => {
    setPassword(generateRandomPassword());
    setShowPassword(true);
  };

  return (
    <div className="card">
      <h3>{initialUrl ? 'アカウント編集' : 'アカウント追加'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="account-url">URL (またはサービス名)</label>
          <input
            id="account-url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="例: google.com"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="account-username">ユーザー名 / Email</label>
          <input
            id="account-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="例: user@example.com"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="account-password">パスワード</label>
          <div style={{ display: 'flex' }}>
            <input
              id="account-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ flexGrow: 1 }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ marginLeft: '5px' }}>
              {showPassword ? '隠す' : '表示'}
            </button>
            <button type="button" onClick={generate} style={{ marginLeft: '5px', backgroundColor: '#28a745' }}>
              生成
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button type="submit">保存</button>
          <button type="button" onClick={onCancel} className="secondary">キャンセル</button>
        </div>
      </form>
    </div>
  );
};
