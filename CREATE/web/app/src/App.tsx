import React, { useState } from 'react';
import { useWallet } from './hooks/useWallet';
import { WalletSetup } from './components/WalletSetup';
import { WalletDashboard } from './components/WalletDashboard';
import { SendTransaction } from './components/SendTransaction';
import { decryptWallet } from './utils/wallet';

export const App = () => {
  const [privateKey, setPrivateKey] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const wallet = useWallet(privateKey);

  // Check if encrypted wallet exists
  const hasEncryptedWallet = !!localStorage.getItem('encryptedWallet');

  const handleUnlock = () => {
    try {
      const encrypted = localStorage.getItem('encryptedWallet');
      if (!encrypted) return;
      const decrypted = decryptWallet(encrypted, password);
      setPrivateKey(decrypted);
      setError('');
    } catch (e) {
      setError("Incorrect password");
    }
  };

  const handleLogout = () => {
    setPrivateKey(null);
    setPassword('');
  };

  const handleClearWallet = () => {
    if (confirm("Are you sure you want to delete your wallet from this browser? Make sure you have a backup!")) {
        localStorage.removeItem('encryptedWallet');
        setPrivateKey(null);
        setPassword('');
        window.location.reload();
    }
  };

  if (privateKey) {
    return (
      <div className="wallet-container">
        <WalletDashboard
          address={wallet.address || ''}
          balance={wallet.balance}
          loading={wallet.loading}
          onRefresh={wallet.refreshBalance}
          onLogout={handleLogout}
        />
        <SendTransaction onSend={wallet.sendTransaction} />
      </div>
    );
  }

  if (hasEncryptedWallet) {
    return (
      <div className="wallet-container" style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="wallet-card" style={{ width: '100%', maxWidth: '350px', textAlign: 'center' }}>
          <h2 className="wallet-header">Unlock Wallet</h2>
          {error && <p className="wallet-error">{error}</p>}
          <input
            type="password"
            className="wallet-input"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            onClick={handleUnlock}
            className="wallet-btn wallet-btn-primary"
          >
            Unlock
          </button>

          <button
            onClick={handleClearWallet}
            className="wallet-link"
            style={{ marginTop: '10px', display: 'block', width: '100%', color: 'red' }}
          >
            Reset / Delete Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wallet-container">
      <WalletSetup onWalletSet={(pk) => setPrivateKey(pk)} />
    </div>
  );
};

export default App;
