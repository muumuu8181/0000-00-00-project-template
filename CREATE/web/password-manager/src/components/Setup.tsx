
import React, { useState, useEffect } from 'react';
import { generateTOTPSecret, verifyTOTP, encryptData } from '../utils/crypto';
import { saveConfig } from '../utils/storage';

interface SetupProps {
  onComplete: () => void;
}

export const Setup: React.FC<SetupProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secret, setSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setSecret(generateTOTPSecret());
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('パスワードが一致しません');
      return;
    }
    if (password.length < 8) {
      setError('パスワードは8文字以上にしてください');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleTOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        const isValid = await verifyTOTP(totpCode, secret);
        if (!isValid) {
        setError('TOTPコードが正しくありません');
        return;
        }

        // Save everything
        const authCheckData = await encryptData("valid-password-check", password);
        await saveConfig('auth_check', authCheckData);

        const encryptedSecret = await encryptData(secret, password);
        await saveConfig('totp_secret', encryptedSecret);

        onComplete();
    } catch (e) {
        setError('保存中にエラーが発生しました: ' + (e as Error).message);
    }
  };

  return (
    <div className="card">
      <h2>初期セットアップ</h2>

      {step === 1 && (
        <form onSubmit={handlePasswordSubmit}>
          <p>マスターパスワードを設定してください。このパスワードは絶対に忘れないでください（復元できません）。</p>
          <div className="form-group">
            <label htmlFor="master-password">マスターパスワード</label>
            <input
              id="master-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">パスワード確認</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit">次へ</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleTOTPSubmit}>
          <p>2要素認証 (2FA) を設定します。以下のシークレットをAuthenticatorアプリ（Google Authenticatorなど）に入力してください。</p>

          <div style={{ background: '#eee', padding: '15px', wordBreak: 'break-all', fontFamily: 'monospace', marginBottom: '20px', textAlign: 'center' }}>
            <strong>{secret}</strong>
          </div>

          <div className="form-group">
            <label htmlFor="totp-code">確認コード (6桁)</label>
            <input
              id="totp-code"
              type="text"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="000000"
              required
              maxLength={6}
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={() => setStep(1)} className="secondary">戻る</button>
            <button type="submit">完了</button>
          </div>
        </form>
      )}
    </div>
  );
};
