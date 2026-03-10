"use client";
import { useEffect, useState } from 'react';
import { Select } from './ui/Select';
import { getAllSets } from '@/lib/storage';
import { ShortcutSet } from '@/lib/types';

export function SetSelector({ selectedId, onSelect }: { selectedId: string, onSelect: (id: string) => void }) {
  const [sets, setSets] = useState<ShortcutSet[]>([]);

  useEffect(() => {
    setSets(getAllSets());
  }, []);

  if (sets.length === 0) {
      return (
          <Select disabled>
              <option>Loading...</option>
          </Select>
      )
  }

  return (
    <Select value={selectedId} onChange={(e) => onSelect(e.target.value)} className="w-full max-w-xs">
        {sets.map(set => (
            <option key={set.id} value={set.id}>
                {set.name} ({set.platform})
            </option>
        ))}
    </Select>
  );
}
