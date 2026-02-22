'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent } from '@/components/ui/Card';
import { addAccommodation, deleteAccommodation } from '@/app/actions';
import { format } from 'date-fns';

interface Accommodation {
  id: number;
  tripId: number;
  name: string;
  address: string | null;
  checkIn: Date;
  checkOut: Date;
  notes: string | null;
}

interface AccommodationSectionProps {
  tripId: number;
  accommodations: Accommodation[];
}

export function AccommodationSection({ tripId, accommodations }: AccommodationSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Accommodations</h3>
        <Button onClick={() => setIsModalOpen(true)}>Add Place</Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {accommodations.map((acc) => (
          <Card key={acc.id} className="bg-white">
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4">
                <form action={deleteAccommodation.bind(null, acc.id, tripId)}>
                  <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700">✕</Button>
                </form>
              </div>
              <h4 className="text-lg font-bold mb-2">{acc.name}</h4>
              <p className="text-sm text-gray-600 mb-1">{acc.address}</p>
              <div className="text-sm text-gray-500 mb-4">
                <p>Check-in: {format(new Date(acc.checkIn), 'MMM d, yyyy')}</p>
                <p>Check-out: {format(new Date(acc.checkOut), 'MMM d, yyyy')}</p>
              </div>
              {acc.notes && <p className="text-sm italic text-gray-500 border-t pt-2">"{acc.notes}"</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Accommodation">
        <form action={async (formData) => {
            await addAccommodation(formData);
            setIsModalOpen(false);
        }} className="space-y-4">
          <input type="hidden" name="tripId" value={tripId} />
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <Input name="name" required placeholder="Hotel Paradise" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <Input name="address" placeholder="123 Beach Rd" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Check-in</label>
              <Input name="checkIn" type="date" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Check-out</label>
              <Input name="checkOut" type="date" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <Input name="notes" placeholder="Reservation #12345" />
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
