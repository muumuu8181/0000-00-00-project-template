
import React, { useState } from 'react';
import { verifyTOTP, decryptData, EncryptedData } from '../utils/crypto';
import { getConfig } from '../utils/storage';

interface LoginProps {
  onLogin: (password: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
        const authCheck: EncryptedData = await getConfig('auth_check');
        if (!authCheck) {
            setError('セットアップが完了していません。データをクリアしてください。');
            return;
        }

        // Try decrypting the check value
        const decrypted = await decryptData(authCheck, password);
        if (decrypted !== "valid-password-check") {
            setError('パスワードが正しくありません');
            return;
        }

        // If password is correct, move to TOTP
        setStep(2);
    } catch (e) {
        setError('パスワードが正しくありません');
        console.error(e);
    }
  };

  const handleTOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
        const encryptedSecret: EncryptedData = await getConfig('totp_secret');
        if (!encryptedSecret) {
            setError('TOTP設定が見つかりません');
            return;
        }

        const secret = await decryptData(encryptedSecret, password);

        const isValid = await verifyTOTP(totpCode, secret);
        if (isValid) {
            onLogin(password);
        } else {
            setError('TOTPコードが無効です');
        }
    } catch (e) {
        setError('エラー: ' + (e as Error).message);
    }
  };

  return (
    <div className="card">
      <h2>ログイン</h2>
      {step === 1 && (
        <form onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label htmlFor="login-password">マスターパスワード</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit">次へ</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleTOTPSubmit}>
          <div className="form-group">
            <label htmlFor="login-totp">2FA コード</label>
            <input
              id="login-totp"
              type="text"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="000000"
              required
              maxLength={6}
            />
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit">ログイン</button>
        </form>
      )}
    </div>
  );
};
