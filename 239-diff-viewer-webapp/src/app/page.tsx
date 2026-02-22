'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { DiffViewer } from '@/components/diff-viewer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Copy, Share2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Language options supported by prism
const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'sql', label: 'SQL' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'text', label: 'Plain Text' },
];

function DiffEditor() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('split');
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize state from URL params
  useEffect(() => {
    if (!isInitialized) {
      const origParam = searchParams.get('original');
      const modParam = searchParams.get('modified');
      const langParam = searchParams.get('language');
      const viewParam = searchParams.get('view');

      if (origParam) setOriginal(origParam);
      if (modParam) setModified(modParam);
      if (langParam) setLanguage(langParam);
      if (viewParam && (viewParam === 'split' || viewParam === 'unified')) setViewMode(viewParam);

      setIsInitialized(true);
    }
  }, [searchParams, isInitialized]);

  // Update URL when state changes (debounced)
  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (original) params.set('original', original);
      if (modified) params.set('modified', modified);
      if (language) params.set('language', language);
      if (viewMode) params.set('view', viewMode);

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }, 500);

    return () => clearTimeout(timer);
  }, [original, modified, language, viewMode, pathname, router, isInitialized]);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    // Could add toast notification here
    alert('Permalink copied to clipboard!');
  };

  const handleClear = () => {
    setOriginal('');
    setModified('');
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-background text-foreground">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-card">
        <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">Diff Viewer</h1>
            <span className="text-xs text-muted-foreground px-2 py-0.5 bg-accent rounded-full">v1.0</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
             <label className="text-sm font-medium">Language:</label>
             <Select
               value={language}
               onChange={(e) => setLanguage(e.target.value)}
               className="w-32 h-8"
             >
               {LANGUAGES.map(lang => (
                 <option key={lang.value} value={lang.value}>{lang.label}</option>
               ))}
             </Select>
          </div>

          <div className="flex bg-muted rounded-md p-1">
            <button
              onClick={() => setViewMode('split')}
              className={cn(
                "px-3 py-1 text-sm rounded-sm transition-all",
                viewMode === 'split' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Split
            </button>
            <button
              onClick={() => setViewMode('unified')}
              className={cn(
                "px-3 py-1 text-sm rounded-sm transition-all",
                viewMode === 'unified' ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Unified
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </Button>

          <Button variant="ghost" size="icon" onClick={handleClear} title="Clear All">
             <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4 p-4 overflow-hidden">
        {/* Input Area */}
        <div className="grid grid-cols-2 gap-4 h-1/3 min-h-[150px]">
          <div className="flex flex-col gap-2 h-full">
            <label className="text-sm font-semibold text-muted-foreground">Original Text</label>
            <Textarea
              className="flex-1 resize-none font-mono text-sm"
              placeholder="Paste original text here..."
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 h-full">
            <label className="text-sm font-semibold text-muted-foreground">Modified Text</label>
            <Textarea
              className="flex-1 resize-none font-mono text-sm"
              placeholder="Paste modified text here..."
              value={modified}
              onChange={(e) => setModified(e.target.value)}
            />
          </div>
        </div>

        {/* Diff Viewer Area */}
        <div className="flex-1 flex flex-col gap-2 min-h-0">
          <label className="text-sm font-semibold text-muted-foreground">Diff Output</label>
          <div className="flex-1 overflow-auto border rounded-md bg-[#1e1e1e]">
             {original || modified ? (
                <DiffViewer
                  original={original}
                  modified={modified}
                  language={language}
                  viewMode={viewMode}
                />
             ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground opacity-50">
                    Enter text above to see the diff
                </div>
             )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading...</div>}>
      <DiffEditor />
    </Suspense>
  );
}
