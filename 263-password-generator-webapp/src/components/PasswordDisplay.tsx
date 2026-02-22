'use client';

import { useState, useEffect } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { calculateEntropy, EntropyResult } from '@/lib/entropy';
import { cn } from '@/lib/utils';

interface PasswordDisplayProps {
  password: string;
  onRegenerate: () => void;
  onCopy?: () => void;
}

export function PasswordDisplay({ password, onRegenerate, onCopy }: PasswordDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [entropy, setEntropy] = useState<EntropyResult | null>(null);

  useEffect(() => {
    if (password) {
      setEntropy(calculateEntropy(password));
    } else {
      setEntropy(null);
    }
  }, [password]);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      if (onCopy) onCopy();
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  const scoreColor = (score: number) => {
    switch (score) {
      case 0: return 'bg-red-500';
      case 1: return 'bg-orange-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-lime-500';
      case 4: return 'bg-green-500';
      default: return 'bg-gray-200';
    }
  };

  const scoreText = (score: number) => {
      switch (score) {
      case 0: return 'Very Weak';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Strong';
      case 4: return 'Very Strong';
      default: return '';
    }
  };

  return (
    <div className="w-full space-y-4 p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <div className="relative group">
        <div className="w-full p-4 pr-24 text-2xl font-mono bg-gray-50 rounded-lg break-all min-h-[4rem] flex items-center text-gray-800">
            {password || <span className="text-gray-400 select-none">Click generate...</span>}
        </div>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
            <button
                onClick={onRegenerate}
                className="p-2 text-gray-500 hover:text-blue-600 transition-colors rounded-md hover:bg-gray-100"
                title="Regenerate"
            >
                <RefreshCw size={20} />
            </button>
            <button
                onClick={handleCopy}
                disabled={!password}
                className="p-2 text-gray-500 hover:text-green-600 transition-colors disabled:opacity-50 rounded-md hover:bg-gray-100"
                title="Copy to clipboard"
            >
                {copied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
            </button>
        </div>
      </div>

      {entropy && password && (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Strength: <strong className={cn("px-2 py-0.5 rounded text-white text-xs uppercase", scoreColor(entropy.score))}>{scoreText(entropy.score)}</strong></span>
            {entropy.crackTime && <span className="text-xs text-gray-400 self-center">Crack time: {entropy.crackTime}</span>}
          </div>

            <div className="flex gap-1 h-1.5 w-full">
                {[0, 1, 2, 3].map((level) => (
                    <div
                        key={level}
                        className={cn(
                            "flex-1 rounded-full transition-colors duration-500 ease-out",
                            (entropy.score > level || (level === 0 && entropy.score === 0)) ? scoreColor(entropy.score) : "bg-gray-200"
                        )}
                    />
                ))}
            </div>

          {(entropy.feedback.warning || entropy.feedback.suggestions.length > 0) && (
            <div className="text-sm bg-yellow-50 p-3 rounded-md text-yellow-800 border border-yellow-100 mt-2">
              {entropy.feedback.warning && <p className="font-medium mb-1 flex items-center gap-2">⚠️ {entropy.feedback.warning}</p>}
              {entropy.feedback.suggestions.length > 0 && (
                <ul className="list-disc list-inside text-xs opacity-90 space-y-0.5">
                    {entropy.feedback.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                    ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
