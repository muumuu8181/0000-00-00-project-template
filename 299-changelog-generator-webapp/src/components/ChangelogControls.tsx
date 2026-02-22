'use client';

import React from 'react';
import { RefreshCw, Download, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChangelogControlsProps {
  onGenerate: () => void;
  onCopy: () => void;
  onDownload: () => void;
  isGenerating: boolean;
  hasContent: boolean;
  className?: string;
}

export function ChangelogControls({ onGenerate, onCopy, onDownload, isGenerating, hasContent, className }: ChangelogControlsProps) {
  return (
    <div className={cn("flex flex-wrap gap-4 mt-4", className)}>
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium shadow-sm"
        aria-label="Generate Changelog"
      >
        <RefreshCw className={cn("w-4 h-4", isGenerating && "animate-spin")} />
        {isGenerating ? 'Generating...' : 'Generate Changelog'}
      </button>

      {hasContent && (
        <>
          <button
            onClick={onCopy}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium shadow-sm border border-gray-300 dark:border-gray-700"
            aria-label="Copy Markdown"
          >
            <Copy className="w-4 h-4" />
            Copy Markdown
          </button>
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors font-medium shadow-sm border border-gray-300 dark:border-gray-700"
            aria-label="Download Markdown"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </>
      )}
    </div>
  );
}
