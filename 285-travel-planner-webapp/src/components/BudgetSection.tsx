'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent } from '@/components/ui/Card';
import { addBudgetItem, deleteBudgetItem } from '@/app/actions';

interface BudgetItem {
  id: number;
  tripId: number;
  description: string;
  amount: number;
  category: string | null;
}

interface BudgetSectionProps {
  tripId: number;
  tripBudget: number;
  items: BudgetItem[];
}

export function BudgetSection({ tripId, tripBudget, items }: BudgetSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const totalSpent = items.reduce((sum, item) => sum + item.amount, 0);
  const remaining = tripBudget - totalSpent;
  const progress = Math.min((totalSpent / tripBudget) * 100, 100);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-xl font-semibold mb-4">Budget Overview</h3>
        <div className="grid grid-cols-3 gap-4 mb-4 text-center">
          <div>
             <p className="text-sm text-gray-500">Total Budget</p>
             <p className="text-2xl font-bold">${tripBudget.toFixed(2)}</p>
          </div>
          <div>
             <p className="text-sm text-gray-500">Spent</p>
             <p className="text-2xl font-bold text-red-500">${totalSpent.toFixed(2)}</p>
          </div>
          <div>
             <p className="text-sm text-gray-500">Remaining</p>
             <p className={`text-2xl font-bold ${remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
               ${remaining.toFixed(2)}
             </p>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${remaining < 0 ? 'bg-red-600' : 'bg-blue-600'}`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Expenses</h3>
        <Button onClick={() => setIsModalOpen(true)}>Add Expense</Button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between items-center bg-gray-50 p-4 rounded-md border">
            <div>
              <p className="font-medium">{item.description}</p>
              <p className="text-sm text-gray-500">{item.category}</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="font-bold text-red-500">-${item.amount.toFixed(2)}</span>
              <form action={deleteBudgetItem.bind(null, item.id, tripId)}>
                <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-500">✕</Button>
              </form>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-500 italic">No expenses recorded yet.</p>}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Expense">
        <form action={async (formData) => {
            await addBudgetItem(formData);
            setIsModalOpen(false);
        }} className="space-y-4">
          <input type="hidden" name="tripId" value={tripId} />
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <Input name="description" required placeholder="Flight tickets" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Amount ($)</label>
            <Input name="amount" type="number" step="0.01" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <Input name="category" placeholder="Transport, Food, etc." />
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
