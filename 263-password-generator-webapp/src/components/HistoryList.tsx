'use client';
import { Copy, Check, Clock } from 'lucide-react';
import { useState } from 'react';

interface HistoryListProps {
  history: string[];
  onClear: () => void;
}

export function HistoryList({ history, onClear }: HistoryListProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (password: string, index: number) => {
    try {
      await navigator.clipboard.writeText(password);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (history.length === 0) return null;

  return (
    <div className="space-y-4 p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <div className="flex justify-between items-center pb-2 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Clock size={18} /> History
        </h3>
        <button
            onClick={onClear}
            className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
        >
            Clear
        </button>
      </div>
      <ul className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
        {history.map((password, index) => (
          <li key={index} className="flex justify-between items-center p-2 rounded hover:bg-gray-50 group border border-transparent hover:border-gray-200 transition-all">
            <span className="font-mono text-sm text-gray-600 truncate mr-4">{password}</span>
            <button
              onClick={() => handleCopy(password, index)}
              className="text-gray-400 hover:text-green-600 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
              title="Copy"
            >
              {copiedIndex === index ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
