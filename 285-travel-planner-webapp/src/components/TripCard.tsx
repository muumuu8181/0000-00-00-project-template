'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { deleteTrip } from '@/app/actions';

interface TripProps {
  id: number;
  name: string;
  startDate: Date;
  endDate: Date;
  budget: number;
}

export function TripCard({ id, name, startDate, endDate, budget }: TripProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle>{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-500">
          {new Date(startDate).toLocaleDateString()} -{' '}
          {new Date(endDate).toLocaleDateString()}
        </p>
        <p className="text-sm font-medium mt-2">Budget: ${budget.toFixed(2)}</p>
        <div className="mt-4 flex space-x-2">
          <Link href={`/trips/${id}`}>
            <Button size="sm" variant="outline">View</Button>
          </Link>
          <form action={deleteTrip.bind(null, id)}>
            <Button size="sm" variant="destructive" type="submit">
              Delete
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
