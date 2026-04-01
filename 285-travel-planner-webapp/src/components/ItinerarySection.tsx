'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { addActivity, deleteActivity } from '@/app/actions';
import { format } from 'date-fns';

interface Activity {
  id: number;
  tripId: number;
  name: string;
  date: Date;
  time: string | null;
  location: string | null;
  notes: string | null;
}

interface ItinerarySectionProps {
  tripId: number;
  startDate: Date;
  endDate: Date;
  activities: Activity[];
}

export function ItinerarySection({ tripId, startDate, endDate, activities }: ItinerarySectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Group activities by date
  const activitiesByDate = activities.reduce((acc, activity) => {
    const dateKey = format(new Date(activity.date), 'yyyy-MM-dd');
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(activity);
    return acc;
  }, {} as Record<string, Activity[]>);

  // Generate date range
  const dates = [];
  let currentDate = new Date(startDate);
  const end = new Date(endDate);
  while (currentDate <= end) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">Itinerary</h3>
        <Button onClick={() => setIsModalOpen(true)}>Add Activity</Button>
      </div>

      <div className="space-y-8">
        {dates.map((date) => {
          const dateKey = format(date, 'yyyy-MM-dd');
          const dayActivities = activitiesByDate[dateKey] || [];

          return (
            <div key={dateKey} className="border-l-2 border-gray-200 pl-4">
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                {format(date, 'EEEE, MMM d')}
              </h4>
              {dayActivities.length === 0 ? (
                <p className="text-gray-500 text-sm italic">No activities planned.</p>
              ) : (
                <div className="space-y-3">
                  {dayActivities.map((activity) => (
                    <Card key={activity.id} className="bg-gray-50">
                      <CardContent className="p-4 flex justify-between items-start">
                        <div>
                          <p className="font-medium">{activity.name}</p>
                          <div className="text-sm text-gray-500 space-y-1">
                            {activity.time && <p>Time: {activity.time}</p>}
                            {activity.location && <p>Location: {activity.location}</p>}
                            {activity.notes && <p className="italic">"{activity.notes}"</p>}
                          </div>
                        </div>
                        <form action={deleteActivity.bind(null, activity.id, tripId)}>
                          <Button size="sm" variant="ghost" className="text-red-500" type="submit">
                            ✕
                          </Button>
                        </form>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Activity">
        <form action={async (formData) => {
            await addActivity(formData);
            setIsModalOpen(false);
        }} className="space-y-4">
          <input type="hidden" name="tripId" value={tripId} />
          <div>
            <label className="block text-sm font-medium text-gray-700">Activity Name</label>
            <Input name="name" required placeholder="Museum visit" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <Input name="date" type="date" required min={format(new Date(startDate), 'yyyy-MM-dd')} max={format(new Date(endDate), 'yyyy-MM-dd')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Time</label>
            <Input name="time" type="time" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Location</label>
            <Input name="location" placeholder="Paris, France" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <Input name="notes" placeholder="Remember tickets" />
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
