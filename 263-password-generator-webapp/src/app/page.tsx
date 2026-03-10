'use client';

import { useState, useEffect } from 'react';
import { PasswordDisplay } from '@/components/PasswordDisplay';
import { ConfigurationForm } from '@/components/ConfigurationForm';
import { HistoryList } from '@/components/HistoryList';
import { BulkGenerator } from '@/components/BulkGenerator';
import { generatePassword, PasswordOptions } from '@/lib/password-generator';
import { ShieldCheck } from 'lucide-react';

export default function Home() {
  const [password, setPassword] = useState('');
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    useUppercase: true,
    useLowercase: true,
    useNumbers: true,
    useSymbols: true,
    pronounceable: false,
  });
  const [history, setHistory] = useState<string[]>([]);
  const [tab, setTab] = useState<'single' | 'bulk'>('single');

  const updatePassword = () => {
      const newPassword = generatePassword(options);
      setPassword(newPassword);
      return newPassword;
  };

  const handleManualRegenerate = () => {
    const pwd = updatePassword();
    addToHistory(pwd);
  };

  const handleCopy = () => {
      addToHistory(password);
  };

  const addToHistory = (pwd: string) => {
    if (!pwd) return;
    setHistory((prev) => {
      // Avoid duplicates at the top
      if (prev[0] === pwd) return prev;
      const newHistory = [pwd, ...prev.filter(p => p !== pwd)].slice(0, 10);
      return newHistory;
    });
  };

  // Regenerate when options change, but don't add to history
  useEffect(() => {
      updatePassword();
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  const clearHistory = () => setHistory([]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-12">
      <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-3">
            <ShieldCheck className="text-blue-600" size={32} />
            <h1 className="text-xl font-bold tracking-tight text-gray-800">Secure Password Generator</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div className="flex gap-4 border-b border-gray-200">
            <button
                className={`pb-2 px-4 font-medium transition-colors border-b-2 ${tab === 'single' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                onClick={() => setTab('single')}
            >
                Single Password
            </button>
            <button
                className={`pb-2 px-4 font-medium transition-colors border-b-2 ${tab === 'bulk' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                onClick={() => setTab('bulk')}
            >
                Bulk Generation
            </button>
        </div>

        {tab === 'single' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                    <PasswordDisplay
                        password={password}
                        onRegenerate={handleManualRegenerate}
                        onCopy={handleCopy}
                    />
                    <ConfigurationForm options={options} onChange={setOptions} />
                </div>
                <div className="lg:col-span-1 sticky top-24">
                    <HistoryList history={history} onClear={clearHistory} />
                </div>
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                     <ConfigurationForm options={options} onChange={setOptions} />
                     <BulkGenerator options={options} />
                </div>
                 <div className="lg:col-span-1 sticky top-24">
                    <div className="p-6 bg-blue-50 rounded-xl border border-blue-100 text-blue-800 text-sm shadow-sm">
                        <p className="font-medium mb-2">Bulk Generation Mode</p>
                        <p>Configure your password settings on the left, then generate multiple passwords at once. Perfect for initial setups or migrations.</p>
                    </div>
                </div>
            </div>
        )}
      </main>

      <footer className="text-center text-gray-400 text-sm py-8 border-t mt-12">
        <p>&copy; {new Date().getFullYear()} Secure Password Generator. All generation happens locally in your browser.</p>
      </footer>
    </div>
  );
}
