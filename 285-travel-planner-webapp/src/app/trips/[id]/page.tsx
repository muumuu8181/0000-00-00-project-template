import { prisma } from '@/lib/db';
import { TripDetails } from '@/components/TripDetails';
import { notFound } from 'next/navigation';

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tripId = parseInt(id);

  if (isNaN(tripId)) notFound();

  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      activities: { orderBy: { date: 'asc' } },
      accommodations: { orderBy: { checkIn: 'asc' } },
      budgetItems: true,
      packingItems: true,
    },
  });

  if (!trip) notFound();

  return <TripDetails trip={trip} />;
}
