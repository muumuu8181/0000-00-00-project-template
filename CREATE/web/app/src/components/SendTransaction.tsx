import React, { useState } from 'react';

interface SendTransactionProps {
  onSend: (to: string, amount: string) => Promise<any>;
}

export const SendTransaction: React.FC<SendTransactionProps> = ({ onSend }) => {
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTxHash('');

    try {
      const receipt = await onSend(to, amount);
      setTxHash(receipt.hash);
      setAmount('');
      setTo('');
    } catch (err: any) {
      setError(err.message || "Failed to send");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallet-card">
      <h3 className="wallet-header">Send ETH</h3>

      {error && <p className="wallet-error">{error}</p>}
      {txHash && (
        <div className="wallet-success">
          <p>Transaction Sent!</p>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="wallet-link"
          >
            View on Etherscan: {txHash.substring(0, 10)}...
          </a>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="wallet-label">Recipient Address</label>
          <input
            type="text"
            className="wallet-input"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="0x..."
            required
          />
        </div>

        <div className="mb-4">
          <label className="wallet-label">Amount (ETH)</label>
          <input
            type="number"
            step="0.000000000000000001"
            className="wallet-input"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="wallet-btn wallet-btn-primary"
        >
          {loading ? 'Sending...' : 'Send Transaction'}
        </button>
      </form>
    </div>
  );
};
