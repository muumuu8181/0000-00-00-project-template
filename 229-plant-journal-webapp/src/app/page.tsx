import { getPlants } from '@/lib/actions';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default async function Home() {
  const plants = await getPlants();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">My Jungle 🌿</h1>
        <Link href="/new">
          <Button>+ Add Plant</Button>
        </Link>
      </div>

      {plants.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500 mb-4 text-lg">No plants added yet.</p>
          <Link href="/new">
            <Button>Start Your Journey</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plants.map((plant) => (
            <Card key={plant.id} className="hover:shadow-lg transition-shadow border-t-4 border-t-green-500">
              <CardHeader>
                <CardTitle>{plant.name}</CardTitle>
                <p className="text-sm text-gray-500 italic">{plant.species || 'Unknown Species'}</p>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-2 text-gray-700">
                  <div className="flex items-center gap-2">
                    <span>💧</span>
                    <span>Water every <span className="font-semibold">{plant.watering_frequency}</span> days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🧪</span>
                    <span>Fertilize every <span className="font-semibold">{plant.fertilizing_frequency}</span> days</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-4">
                    Added {formatDistanceToNow(new Date(plant.created_at), { addSuffix: true })}
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/plants/${plant.id}`} className="w-full">
                  <Button className="w-full bg-white text-green-700 border border-green-600 hover:bg-green-50">
                    View Details
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
