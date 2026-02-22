'use client';

import { useState } from 'react';
import { ChangelogInput } from '@/components/ChangelogInput';
import { ChangelogPreview } from '@/components/ChangelogPreview';
import { ChangelogControls } from '@/components/ChangelogControls';
import { categorizeCommits } from '@/lib/categorizer';
import type { ChangelogData, Commit } from '@/lib/types';

export default function Home() {
  const [input, setInput] = useState('');
  const [sections, setSections] = useState<ChangelogData>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commits: input }),
      });
      const data = await res.json();
      if (data.parsed) {
        // Categorize on client
        const newSections = categorizeCommits(data.parsed as Commit[]);
        setSections(newSections);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to generate changelog');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMarkdown = (data: ChangelogData) => {
    return Object.entries(data)
      .filter(([key, items]) => items && items.length > 0)
      .map(([key, items]) => {
        return `### ${key}\n\n${items.map(item => `- ${item}`).join('\n')}`;
      })
      .join('\n\n');
  };

  const handleCopy = () => {
    const markdown = generateMarkdown(sections);
    navigator.clipboard.writeText(markdown);
    alert('Copied to clipboard!');
  };

  const handleDownload = () => {
    const markdown = generateMarkdown(sections);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CHANGELOG.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-black p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-gray-900 dark:text-white">
            Changelog Generator
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Paste your conventional commits and generate a clean changelog.
          </p>
        </header>

        <section className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 space-y-4">
          <ChangelogInput
            value={input}
            onChange={setInput}
            placeholder={`feat(auth): add login page\nfix(api): handle 404 errors\nchore: update dependencies`}
          />
          <ChangelogControls
            onGenerate={handleGenerate}
            onCopy={handleCopy}
            onDownload={handleDownload}
            isGenerating={isGenerating}
            hasContent={Object.keys(sections).length > 0}
          />
        </section>

        {Object.keys(sections).length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              Preview
            </h2>
            <ChangelogPreview
              sections={sections}
              onUpdateSection={(key, items) => setSections(prev => ({ ...prev, [key]: items }))}
            />
          </section>
        )}
      </div>
    </main>
  );
}
