import { prisma } from '@/lib/db';
import { CreateTripModal } from '@/components/CreateTripModal';
import { TripCard } from '@/components/TripCard';

export default async function Dashboard() {
  const trips = await prisma.trip.findMany({
    orderBy: { startDate: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Your Trips</h2>
        <CreateTripModal />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trips.map((trip) => (
          <div key={trip.id} className="relative">
             <TripCard
                id={trip.id}
                name={trip.name}
                startDate={trip.startDate}
                endDate={trip.endDate}
                budget={trip.budget}
              />
          </div>
        ))}
        {trips.length === 0 && (
          <p className="text-gray-500 col-span-full text-center py-10">
            No trips planned yet. Create one above!
          </p>
        )}
      </div>
    </div>
  );
}
