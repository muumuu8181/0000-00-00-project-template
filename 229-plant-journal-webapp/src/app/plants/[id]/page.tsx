import { getPlant, deletePlant, addLog } from '@/lib/actions';
import { notFound } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';

export default async function PlantDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const plantId = parseInt(id);

  if (isNaN(plantId)) {
    notFound();
  }

  const plantData = await getPlant(plantId);

  if (!plantData) {
    notFound();
  }

  const { plant, logs } = plantData;

  const addLogWithId = addLog.bind(null, plant.id);
  const deletePlantWithId = deletePlant.bind(null, plant.id);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-4xl font-bold text-green-800">{plant.name}</h1>
          <p className="text-xl text-gray-600">{plant.species || 'Unknown Species'}</p>
        </div>
        <form action={deletePlantWithId}>
          <Button type="submit" className="bg-red-500 hover:bg-red-600 text-white">
            Delete Plant
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar: Info & Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Care Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-600">Watering</span>
                <span className="font-semibold">Every {plant.watering_frequency} days</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-600">Fertilizing</span>
                <span className="font-semibold">Every {plant.fertilizing_frequency} days</span>
              </div>
              <div className="pt-2 text-xs text-gray-400">
                Added {new Date(plant.created_at).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200 shadow-md">
            <CardHeader className="bg-green-50 rounded-t-lg">
              <CardTitle className="text-green-800">Add Log Entry</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form action={addLogWithId} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="type">Log Type</Label>
                  <div className="relative">
                    <select
                      id="type"
                      name="type"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border-gray-300 focus:border-green-500 focus:ring-green-500 appearance-none"
                      required
                      defaultValue="water"
                    >
                      <option value="water">💧 Water</option>
                      <option value="fertilizer">🧪 Fertilizer</option>
                      <option value="health">🩺 Health Check</option>
                      <option value="photo">📸 Photo</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="note">Note (Optional)</Label>
                  <Textarea id="note" name="note" placeholder="Leaves looking great..." rows={3} />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="photo_url">Photo URL (Optional)</Label>
                  <Input id="photo_url" name="photo_url" placeholder="https://..." />
                </div>

                <Button type="submit" className="w-full">Save Entry</Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Main: History */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <span>Care History</span>
            <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{logs.length} entries</span>
          </h2>

          {logs.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <p className="text-gray-500">No logs yet. Record your first care activity!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <Card key={log.id} className="overflow-hidden transition-all hover:shadow-md">
                  <div className={`h-2 w-full ${
                    log.type === 'water' ? 'bg-blue-400' :
                    log.type === 'fertilizer' ? 'bg-purple-400' :
                    log.type === 'health' ? 'bg-red-400' :
                    'bg-yellow-400'
                  }`} />
                  <CardContent className="pt-4 pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl" role="img" aria-label={log.type}>
                          {log.type === 'water' && '💧'}
                          {log.type === 'fertilizer' && '🧪'}
                          {log.type === 'health' && '🩺'}
                          {log.type === 'photo' && '📸'}
                        </span>
                        <div>
                          <p className="font-semibold capitalize text-gray-800">{log.type}</p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </div>
                    {log.note && <p className="text-gray-700 mt-2 bg-gray-50 p-3 rounded-md text-sm">{log.note}</p>}
                    {log.photo_url && (
                      <div className="mt-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={log.photo_url}
                          alt="Log entry"
                          className="rounded-lg max-h-96 object-cover border border-gray-200"
                          style={{ maxWidth: '100%' }}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
