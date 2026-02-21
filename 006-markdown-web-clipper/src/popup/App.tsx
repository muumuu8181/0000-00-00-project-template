import { useState, useEffect } from 'react';
import { applyTemplate, DEFAULT_TEMPLATE, TemplateData } from '../core/template';
import { MarkdownResult } from '../core/markdown';
import { Copy, Download, Settings, RefreshCw, Check, AlertCircle, ExternalLink } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [markdown, setMarkdown] = useState('');
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [vaultName, setVaultName] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [data, setData] = useState<TemplateData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Load settings
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.get(['template', 'vaultName'], (result) => {
        if (result.template) setTemplate(result.template);
        if (result.vaultName) setVaultName(result.vaultName);
      });
    }
  }, []);

  useEffect(() => {
    if (data) {
      setMarkdown(applyTemplate(template, data));
    }
  }, [template, data]);

  const handleClip = async () => {
    setStatus('loading');
    setErrorMessage('');
    setCopied(false);

    try {
      if (typeof chrome === 'undefined' || !chrome.tabs) {
        throw new Error('Extension API not available (are you in dev mode?)');
      }

      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length === 0) throw new Error('No active tab');

      const tabId = tabs[0].id!;

      // Try to send message
      try {
        const response = await chrome.tabs.sendMessage(tabId, { action: 'CLIP' });

        if (response && response.success) {
          const result: MarkdownResult = response.data;
          const templateData: TemplateData = {
            ...result,
            date: new Date(),
          };
          setData(templateData);
          setStatus('success');
        } else {
          throw new Error(response?.error || 'Unknown error from content script');
        }
      } catch (e) {
        // If content script is not ready, we might need to inject it or reload
        // But for this MVP we assume manifest injects it.
        // Common error: "Could not establish connection. Receiving end does not exist."
        throw new Error('Content script not ready. Try reloading the page.');
      }

    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMessage((err as Error).message);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data?.title || 'clipping'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveSettings = () => {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.set({ template, vaultName }, () => {
        setShowSettings(false);
      });
    } else {
      setShowSettings(false);
    }
  };

  const openInObsidian = () => {
    if (!vaultName) {
      alert('Please configure your Obsidian Vault Name in settings.');
      setShowSettings(true);
      return;
    }
    const encodedContent = encodeURIComponent(markdown);
    const encodedName = encodeURIComponent(data?.title || 'clipping');
    const encodedVault = encodeURIComponent(vaultName);
    const uri = `obsidian://new?vault=${encodedVault}&name=${encodedName}&content=${encodedContent}`;
    window.open(uri, '_blank');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm">
        <h1 className="text-lg font-semibold text-gray-800">Markdown Clipper</h1>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
          title="Settings"
        >
          <Settings size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-hidden p-4 flex flex-col gap-4">
        {showSettings ? (
          <div className="flex flex-col gap-3 h-full">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Obsidian Vault Name</label>
              <input
                type="text"
                className="p-2 border rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={vaultName}
                onChange={(e) => setVaultName(e.target.value)}
                placeholder="MyVault"
              />
            </div>
            <h2 className="text-sm font-medium text-gray-700">Template</h2>
            <textarea
              className="flex-1 p-3 border rounded-md font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setTemplate(DEFAULT_TEMPLATE)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Reset Default
              </button>
              <button
                onClick={saveSettings}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <button
                onClick={handleClip}
                disabled={status === 'loading'}
                className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-all font-medium"
              >
                {status === 'loading' ? <RefreshCw className="animate-spin" size={18} /> : 'Clip Page'}
              </button>
            </div>

            {status === 'error' && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex-1 relative border rounded-md bg-white overflow-hidden shadow-sm">
               <textarea
                className="w-full h-full p-3 font-mono text-sm resize-none outline-none"
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Clipped markdown will appear here..."
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                disabled={!markdown}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 border rounded-md transition-colors",
                  copied ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-gray-300 hover:bg-gray-50"
                )}
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={downloadFile}
                disabled={!markdown}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 bg-white rounded-md hover:bg-gray-50 disabled:opacity-50"
                title="Download .md"
              >
                <Download size={18} />
              </button>
              <button
                onClick={openInObsidian}
                disabled={!markdown}
                className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 bg-white rounded-md hover:bg-gray-50 disabled:opacity-50 text-purple-600"
                title="Open in Obsidian"
              >
                <ExternalLink size={18} />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
