'use client';

import { useActionState } from 'react';
import { addItem, ActionState } from '@/app/actions';

const initialState: ActionState = {
  message: '',
  errors: undefined,
};

export default function AddItemForm() {
  const [state, formAction, isPending] = useActionState(addItem, initialState);

  return (
    <form action={formAction} className="space-y-4 p-4 border rounded-lg bg-white shadow-sm">
      <h3 className="font-bold text-lg mb-2">Add New Item</h3>
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
        <input type="text" id="title" name="title" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2" />
        {state?.errors?.title && <p className="text-red-500 text-sm">{state.errors.title}</p>}
      </div>
      <div>
        <label htmlFor="url" className="block text-sm font-medium text-gray-700">URL</label>
        <input type="url" id="url" name="url" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2" />
      </div>
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
        <select id="status" name="status" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2">
            <option value="to-read">To Read</option>
            <option value="reading">Reading</option>
            <option value="done">Done</option>
        </select>
      </div>
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags</label>
        <input type="text" id="tags" name="tags" placeholder="tech, react, etc" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2" />
      </div>
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes</label>
        <textarea id="notes" name="notes" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"></textarea>
      </div>
      <button type="submit" disabled={isPending} className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50">
        {isPending ? 'Adding...' : 'Add Item'}
      </button>
      {state?.message && <p className="text-green-600 text-sm mt-2">{state.message}</p>}
    </form>
  );
}
