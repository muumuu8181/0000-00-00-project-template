
import React from 'react';
import { VaultItem } from '../utils/storage';

interface SecurityAuditProps {
  vault: VaultItem[];
  decryptedPasswords: Record<number, string>;
}

export const SecurityAudit: React.FC<SecurityAuditProps> = ({ vault, decryptedPasswords }) => {
  const issues: string[] = [];

  const checkPassword = (password: string, item: VaultItem) => {
    if (!password) return;
    if (password.length < 8) {
      issues.push(`⚠️ [${item.username} @ ${item.url}] パスワードが短すぎます (8文字未満)`);
    }
    if (!/[0-9]/.test(password) || !/[!@#$%^&*]/.test(password)) {
      issues.push(`⚠️ [${item.username} @ ${item.url}] パスワードの複雑さが不足しています (数字や記号を含めてください)`);
    }
  };

  const checkReuse = () => {
    const passwordMap = new Map<string, string[]>();
    vault.forEach(item => {
      const pwd = decryptedPasswords[item.id!];
      if (pwd) {
        if (!passwordMap.has(pwd)) passwordMap.set(pwd, []);
        passwordMap.get(pwd)!.push(`${item.username} @ ${item.url}`);
      }
    });

    passwordMap.forEach((accounts, pwd) => {
      if (accounts.length > 1) {
        issues.push(`⛔ パスワードの使い回しを検出: ${accounts.join(', ')}`);
      }
    });
  };

  vault.forEach(item => {
    const pwd = decryptedPasswords[item.id!];
    if (pwd) checkPassword(pwd, item);
  });
  checkReuse();

  return (
    <div className="card">
      <h3>セキュリティ監査</h3>
      {issues.length === 0 ? (
        <p style={{ color: 'green' }}>✅ 問題は検出されませんでした。</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {issues.map((issue, idx) => (
            <li key={idx} className={issue.startsWith('⛔') ? 'audit-danger' : 'audit-warning'}>
              {issue}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
