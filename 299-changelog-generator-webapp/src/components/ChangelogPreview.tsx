'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { ChangelogData } from '@/lib/types';
import { X, Plus } from 'lucide-react';

interface ChangelogPreviewProps {
  sections: ChangelogData;
  onUpdateSection: (key: string, items: string[]) => void;
  className?: string;
}

export function ChangelogPreview({ sections, onUpdateSection, className }: ChangelogPreviewProps) {
  const handleItemChange = (sectionKey: string, index: number, value: string) => {
    const newItems = [...(sections[sectionKey] || [])];
    newItems[index] = value;
    onUpdateSection(sectionKey, newItems);
  };

  const handleDeleteItem = (sectionKey: string, index: number) => {
    const newItems = [...(sections[sectionKey] || [])].filter((_, i) => i !== index);
    onUpdateSection(sectionKey, newItems);
  };

  const handleAddItem = (sectionKey: string) => {
    const newItems = [...(sections[sectionKey] || []), 'New item'];
    onUpdateSection(sectionKey, newItems);
  };

  // Order sections? Usually Added, Changed, Deprecated, Removed, Fixed, Security.
  const order = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security', 'Other'];
  const sortedKeys = Object.keys(sections).sort((a, b) => {
    const idxA = order.indexOf(a);
    const idxB = order.indexOf(b);
    if (idxA === -1 && idxB === -1) return a.localeCompare(b);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

  return (
    <div className={cn("w-full space-y-6", className)}>
      {sortedKeys.map((key) => {
        const items = sections[key];
        if (!items || items.length === 0) return null;

        return (
          <div key={key} className="border rounded-lg p-4 bg-white dark:bg-gray-950 shadow-sm border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold mb-3 text-gray-900 dark:text-gray-100 flex items-center justify-between">
              {key}
              <button
                onClick={() => handleAddItem(key)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                title="Add Item"
              >
                <Plus className="w-4 h-4 text-gray-500" />
              </button>
            </h3>
            <ul className="space-y-2">
              {items.map((item, index) => (
                <li key={index} className="flex gap-2 items-start group">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
                  <textarea
                    value={item}
                    onChange={(e) => handleItemChange(key, index, e.target.value)}
                    className="flex-1 bg-transparent resize-y border-none focus:ring-0 p-0 text-gray-700 dark:text-gray-300 text-sm leading-relaxed min-h-[1.5rem]"
                    rows={1}
                    onInput={(e) => {
                      e.currentTarget.style.height = 'auto';
                      e.currentTarget.style.height = e.currentTarget.scrollHeight + 'px';
                    }}
                  />
                  <button
                    onClick={() => handleDeleteItem(key, index)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                    title="Delete"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
