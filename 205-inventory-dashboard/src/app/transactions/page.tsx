'use client';
import { useEffect, useState } from 'react';
import { Transaction } from '@/lib/types';
import { TransactionHistory } from '@/components/TransactionHistory';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h1>
      <TransactionHistory transactions={transactions} />
    </div>
  );
}
