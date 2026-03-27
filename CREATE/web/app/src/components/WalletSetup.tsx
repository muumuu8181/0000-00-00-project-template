import React, { useState } from 'react';
import { createWallet, encryptWallet } from '../utils/wallet';

interface WalletSetupProps {
  onWalletSet: (privateKey: string) => void;
}

export const WalletSetup: React.FC<WalletSetupProps> = ({ onWalletSet }) => {
  const [password, setPassword] = useState('');
  const [privateKeyInput, setPrivateKeyInput] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!password) {
      setError("Please set a password first.");
      return;
    }
    const wallet = createWallet();
    const encrypted = encryptWallet(wallet.privateKey, password);
    localStorage.setItem('encryptedWallet', encrypted);
    onWalletSet(wallet.privateKey);
  };

  const handleImport = () => {
    if (!password) {
      setError("Please set a password first.");
      return;
    }
    if (!privateKeyInput.startsWith('0x') || privateKeyInput.length !== 66) {
        setError("Invalid private key format (must start with 0x and be 66 chars)");
        return;
    }
    try {
      const encrypted = encryptWallet(privateKeyInput, password);
      localStorage.setItem('encryptedWallet', encrypted);
      onWalletSet(privateKeyInput);
    } catch (e) {
      setError("Invalid private key or encryption failed");
    }
  };

  return (
    <div className="wallet-card">
      <h2 className="wallet-header">Blockchain Wallet Setup</h2>
      {error && <p className="wallet-error">{error}</p>}

      <div className="mb-4">
        <label className="wallet-label">Set Encryption Password</label>
        <input
          type="password"
          className="wallet-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (required for local storage)"
        />
      </div>

      <div className="mb-6">
        <button
          onClick={handleCreate}
          className="wallet-btn wallet-btn-primary"
        >
          Create New Wallet
        </button>
      </div>

      <div className="border-t pt-4">
        <h3 className="wallet-label">Or Import Existing</h3>
        <input
          type="text"
          className="wallet-input"
          value={privateKeyInput}
          onChange={(e) => setPrivateKeyInput(e.target.value)}
          placeholder="Private Key (0x...)"
        />
        <button
          onClick={handleImport}
          className="wallet-btn wallet-btn-secondary"
        >
          Import Wallet
        </button>
      </div>
    </div>
  );
};
