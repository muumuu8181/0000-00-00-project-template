'use client';
import { useState } from 'react';
import { PasswordOptions, generatePassword } from '@/lib/password-generator';
import { Download, Copy, Check } from 'lucide-react';

interface BulkGeneratorProps {
  options: PasswordOptions;
}

export function BulkGenerator({ options }: BulkGeneratorProps) {
  const [count, setCount] = useState(10);
  const [generated, setGenerated] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(generatePassword(options));
    }
    setGenerated(list);
  };

  const handleCopy = async () => {
    if (generated.length === 0) return;
    try {
      await navigator.clipboard.writeText(generated.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = () => {
    if (generated.length === 0) return;
    const blob = new Blob([generated.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passwords-${new Date().toISOString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800">Bulk Generator</h3>
      <div className="flex gap-4 items-center">
        <input
            type="number"
            min="1"
            max="1000"
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value))}
            className="border rounded-md px-3 py-2 w-24 text-center focus:ring-blue-500 focus:border-blue-500 outline-none border-gray-300"
        />
        <button
            onClick={handleGenerate}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium shadow-sm hover:shadow"
        >
            Generate {count}
        </button>
      </div>

      {generated.length > 0 && (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-center text-sm text-gray-500">
                <span>{generated.length} passwords generated</span>
                <div className="flex gap-2">
                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                    >
                        {copied ? <Check size={16} className="text-green-600"/> : <Copy size={16} />}
                        Copy
                    </button>
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                    >
                        <Download size={16} />
                        Download
                    </button>
                </div>
            </div>
            <textarea
                readOnly
                value={generated.join('\n')}
                className="w-full h-40 p-3 border rounded-md font-mono text-sm bg-gray-50 text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
        </div>
      )}
    </div>
  );
}
