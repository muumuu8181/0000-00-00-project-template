'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { createTrip } from '@/app/actions';

export function CreateTripModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Create Trip</Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="New Trip">
        <form action={createTrip} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Trip Name</label>
            <Input name="name" required placeholder="e.g. Summer Vacation" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Start Date</label>
            <Input name="startDate" type="date" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">End Date</label>
            <Input name="endDate" type="date" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Budget ($)</label>
            <Input name="budget" type="number" step="0.01" />
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
