'use client';

import { Tabs } from '@/components/ui/Tabs';
import { ItinerarySection } from '@/components/ItinerarySection';
import { AccommodationSection } from '@/components/AccommodationSection';
import { BudgetSection } from '@/components/BudgetSection';
import { PackingSection } from '@/components/PackingSection';
import { TripPdfButton } from '@/components/TripPdf';

interface TripDetailsProps {
  trip: any;
}

export function TripDetails({ trip }: TripDetailsProps) {
  const tabs = [
    {
      id: 'itinerary',
      label: 'Itinerary',
      content: <ItinerarySection tripId={trip.id} startDate={trip.startDate} endDate={trip.endDate} activities={trip.activities} />,
    },
    {
      id: 'accommodation',
      label: 'Accommodation',
      content: <AccommodationSection tripId={trip.id} accommodations={trip.accommodations} />,
    },
    {
      id: 'budget',
      label: 'Budget',
      content: <BudgetSection tripId={trip.id} tripBudget={trip.budget} items={trip.budgetItems} />,
    },
    {
      id: 'packing',
      label: 'Packing List',
      content: <PackingSection tripId={trip.id} items={trip.packingItems} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold">{trip.name}</h2>
          <p className="text-gray-500">
            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
          </p>
        </div>
        <TripPdfButton trip={trip} />
      </div>

      <Tabs tabs={tabs} defaultTab="itinerary" />
    </div>
  );
}
