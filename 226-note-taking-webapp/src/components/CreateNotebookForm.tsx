'use client'

import { createNotebook } from '@/app/actions';
import { useState } from 'react';

export default function CreateNotebookForm() {
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createNotebook(name);
    setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <input
        name="name"
        placeholder="+ New Notebook"
        className="w-full p-2 bg-background border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
    </form>
  );
}
