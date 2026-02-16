import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface WalletDashboardProps {
  address: string;
  balance: string;
  loading: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

export const WalletDashboard: React.FC<WalletDashboardProps> = ({
  address,
  balance,
  loading,
  onRefresh,
  onLogout
}) => {
  return (
    <div className="wallet-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 className="wallet-header">Wallet Dashboard</h2>
        <button onClick={onLogout} className="wallet-link" style={{ color: 'red' }}>Logout</button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <p className="wallet-label">Address (Sepolia):</p>
        <p className="wallet-address">{address}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', padding: '10px', background: 'white' }}>
        <QRCodeSVG value={address} size={150} />
      </div>

      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <p style={{ color: '#666' }}>Balance</p>
        <h3 className="wallet-balance">{parseFloat(balance).toFixed(4)} ETH</h3>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="wallet-link"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
    </div>
  );
};
