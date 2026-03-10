'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface ChangelogInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function ChangelogInput({ value, onChange, className, placeholder }: ChangelogInputProps) {
  return (
    <div className={cn("w-full flex flex-col", className)}>
      <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
        Paste Conventional Commits
      </label>
      <textarea
        className="w-full h-64 p-4 border rounded-lg bg-gray-50 dark:bg-gray-900 border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-sm resize-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "feat: new feature\nfix: bug fix\n..."}
        aria-label="Commit Input"
      />
    </div>
  );
}
