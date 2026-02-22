import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { computeDiff, DiffResult } from '@/lib/diff-utils';
import { cn } from '@/lib/utils';

interface DiffViewerProps {
  original: string;
  modified: string;
  language: string;
  viewMode: 'split' | 'unified';
}

export function DiffViewer({ original, modified, language, viewMode }: DiffViewerProps) {
  const diffResult = React.useMemo(() => computeDiff(original, modified), [original, modified]);

  if (viewMode === 'split') {
    return <SplitView diffResult={diffResult} language={language} />;
  }

  return <UnifiedView diffResult={diffResult} language={language} />;
}

function UnifiedView({ diffResult, language }: { diffResult: DiffResult; language: string }) {
  // Flatten changes into lines for unified view to handle per-line styling easily
  const lines: { type: 'added' | 'removed' | 'common'; content: string }[] = [];

  diffResult.changes.forEach(part => {
      const type = part.added ? 'added' : part.removed ? 'removed' : 'common';
      const partLines = part.value.replace(/\n$/, '').split('\n');
      partLines.forEach(l => lines.push({ type, content: l }));
  });

  return (
    <div className="font-mono text-xs md:text-sm bg-[#1e1e1e] rounded-md overflow-x-auto border border-gray-800 p-2">
      {lines.map((line, index) => {
        const bgClass = line.type === 'added' ? 'bg-green-900/30' : line.type === 'removed' ? 'bg-red-900/30' : '';
        const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';

        return (
          <div key={index} className={cn("flex w-full min-w-max", bgClass)}>
             <span className="w-6 inline-block text-gray-500 select-none text-center mr-2">{prefix}</span>
             <div className="flex-1">
                 <SyntaxHighlighter
                    language={language}
                    style={vscDarkPlus}
                    customStyle={{ margin: 0, padding: 0, background: 'transparent' }}
                    codeTagProps={{ style: { fontFamily: 'inherit' } }}
                    wrapLines={false} // Unified view usually scrolls horizontally
                 >
                   {line.content || ' '}
                 </SyntaxHighlighter>
             </div>
          </div>
        );
      })}
    </div>
  );
}

function SplitView({ diffResult, language }: { diffResult: DiffResult; language: string }) {
  const rows: Array<{
    left?: { content: string; type: 'removed' | 'common' | 'empty' };
    right?: { content: string; type: 'added' | 'common' | 'empty' };
  }> = [];

  let i = 0;
  while (i < diffResult.changes.length) {
    const current = diffResult.changes[i];
    const next = diffResult.changes[i + 1];

    if (current.removed && next && next.added) {
      const leftLines = current.value.replace(/\n$/, '').split('\n');
      const rightLines = next.value.replace(/\n$/, '').split('\n');
      const maxLines = Math.max(leftLines.length, rightLines.length);

      for (let j = 0; j < maxLines; j++) {
        rows.push({
          left: leftLines[j] !== undefined ? { content: leftLines[j], type: 'removed' } : { content: '', type: 'empty' },
          right: rightLines[j] !== undefined ? { content: rightLines[j], type: 'added' } : { content: '', type: 'empty' },
        });
      }
      i += 2;
    } else if (current.removed) {
      const lines = current.value.replace(/\n$/, '').split('\n');
      lines.forEach(line => {
        rows.push({
          left: { content: line, type: 'removed' },
          right: { content: '', type: 'empty' },
        });
      });
      i++;
    } else if (current.added) {
      const lines = current.value.replace(/\n$/, '').split('\n');
      lines.forEach(line => {
        rows.push({
          left: { content: '', type: 'empty' },
          right: { content: line, type: 'added' },
        });
      });
      i++;
    } else {
      const lines = current.value.replace(/\n$/, '').split('\n');
      lines.forEach(line => {
        rows.push({
          left: { content: line, type: 'common' },
          right: { content: line, type: 'common' },
        });
      });
      i++;
    }
  }

  return (
    <div className="font-mono text-xs md:text-sm bg-[#1e1e1e] rounded-md overflow-x-auto border border-gray-800">
        <div className="flex flex-col min-w-max">
            {rows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 divide-x divide-gray-700 hover:bg-white/5">
                    <LineRow content={row.left?.content} type={row.left?.type} language={language} />
                    <LineRow content={row.right?.content} type={row.right?.type} language={language} />
                </div>
            ))}
        </div>
    </div>
  );
}

function LineRow({ content, type, language }: { content?: string, type?: string, language: string }) {
    const bgClass =
        type === 'added' ? 'bg-green-900/20' :
        type === 'removed' ? 'bg-red-900/20' :
        '';

    return (
        <div className={cn("px-2 py-0.5 whitespace-pre overflow-x-hidden", bgClass)}>
             {/* Use a non-breaking space for empty lines to maintain height if needed,
                 though padding/flex usually handles it. */}
             <SyntaxHighlighter
                language={language}
                style={vscDarkPlus}
                customStyle={{ margin: 0, padding: 0, background: 'transparent' }}
                codeTagProps={{ style: { fontFamily: 'inherit' } }}
             >
               {content || ' '}
             </SyntaxHighlighter>
        </div>
    )
}
