'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { addPackingItem, togglePackingItem, deletePackingItem } from '@/app/actions';

interface PackingItem {
  id: number;
  tripId: number;
  name: string;
  isChecked: boolean;
}

interface PackingSectionProps {
  tripId: number;
  items: PackingItem[];
}

export function PackingSection({ tripId, items }: PackingSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Packing List</h3>
        <Button onClick={() => setIsModalOpen(true)}>Add Item</Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-4 space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={item.isChecked}
                onChange={() => togglePackingItem(item.id, !item.isChecked, tripId)}
                className="h-5 w-5 rounded border-gray-300 text-black focus:ring-black"
              />
              <span className={`${item.isChecked ? 'line-through text-gray-500' : ''}`}>
                {item.name}
              </span>
            </div>
            <form action={deletePackingItem.bind(null, item.id, tripId)}>
              <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-500">
                ✕
              </Button>
            </form>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-500 italic p-2">No items in packing list.</p>}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Item">
        <form action={async (formData) => {
            await addPackingItem(formData);
            setIsModalOpen(false);
        }} className="space-y-4">
          <input type="hidden" name="tripId" value={tripId} />
          <div>
            <label className="block text-sm font-medium text-gray-700">Item Name</label>
            <Input name="name" required placeholder="Sunscreen" />
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
