'use client';

import { useState } from 'react';
import { updateStatus, deleteItem, updateItem } from '@/app/actions';
import { Trash2, ExternalLink, Edit } from 'lucide-react';

interface ItemProps {
  item: {
    id: number;
    title: string;
    url: string | null;
    status: string;
    tags: string | null;
    notes: string | null;
  };
}

export default function ItemCard({ item }: ItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
      if(confirm('Are you sure?')) {
          await deleteItem(item.id);
      }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLoading(true);
      await updateStatus(item.id, e.target.value);
      setLoading(false);
  };

  const handleUpdate = async (formData: FormData) => {
    setLoading(true);
    await updateItem(item.id, formData);
    setIsEditing(false);
    setLoading(false);
  };

  if (isEditing) {
    return (
      <form action={handleUpdate} className="p-4 border rounded shadow-sm bg-white space-y-2">
        <input name="title" defaultValue={item.title} required className="w-full border p-1 rounded" placeholder="Title" />
        <input name="url" defaultValue={item.url || ''} className="w-full border p-1 rounded" placeholder="URL" />
        <select name="status" defaultValue={item.status} className="w-full border p-1 rounded">
             <option value="to-read">To Read</option>
            <option value="reading">Reading</option>
            <option value="done">Done</option>
        </select>
        <input name="tags" defaultValue={item.tags || ''} className="w-full border p-1 rounded" placeholder="Tags" />
        <textarea name="notes" defaultValue={item.notes || ''} className="w-full border p-1 rounded" placeholder="Notes" />
        <div className="flex gap-2">
            <button type="submit" disabled={loading} className="bg-green-500 text-white px-3 py-1 rounded text-sm">Save</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-300 text-black px-3 py-1 rounded text-sm">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <div className="p-4 border rounded shadow-sm bg-white hover:shadow-md transition-shadow" data-testid="item-card">
      <div className="flex justify-between items-start">
        <div>
            <h3 className="font-semibold text-lg">{item.title}</h3>
            {item.url && (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm flex items-center gap-1 hover:underline">
                    {item.url} <ExternalLink size={12} />
                </a>
            )}
        </div>
        <div className="flex gap-2">
            <button onClick={() => setIsEditing(true)} className="text-gray-500 hover:text-blue-500" aria-label="Edit">
                <Edit size={18} />
            </button>
            <button onClick={handleDelete} className="text-gray-500 hover:text-red-500" aria-label="Delete">
                <Trash2 size={18} />
            </button>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span className={`px-2 py-1 rounded-full text-xs ${
            item.status === 'done' ? 'bg-green-100 text-green-800' :
            item.status === 'reading' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
        }`}>
            {item.status}
        </span>

        <select
            value={item.status}
            onChange={handleStatusChange}
            disabled={loading}
            className="text-xs border rounded p-1"
            aria-label="Change Status"
        >
             <option value="to-read">To Read</option>
            <option value="reading">Reading</option>
            <option value="done">Done</option>
        </select>
      </div>

      {item.tags && (
        <div className="mt-2 text-xs text-gray-500">
            Tags: {item.tags}
        </div>
      )}
      {item.notes && (
        <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded">
            {item.notes}
        </div>
      )}
    </div>
  );
}
