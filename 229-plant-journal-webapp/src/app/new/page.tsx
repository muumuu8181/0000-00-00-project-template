import { addPlant } from '@/lib/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

export default function NewPlantPage() {
  return (
    <div className="max-w-2xl mx-auto mt-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-green-700">Add New Plant</CardTitle>
          <p className="text-gray-500">Track a new green friend.</p>
        </CardHeader>
        <CardContent>
          <form action={addPlant} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Plant Name *</Label>
              <Input id="name" name="name" placeholder="e.g., Monty the Monstera" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="species">Species</Label>
              <Input id="species" name="species" placeholder="e.g., Monstera Deliciosa" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="watering">Watering Frequency (days)</Label>
                <Input
                  id="watering"
                  name="watering"
                  type="number"
                  defaultValue="7"
                  min="1"
                  required
                />
                <p className="text-xs text-gray-500">How often does it need water?</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fertilizing">Fertilizing Frequency (days)</Label>
                <Input
                  id="fertilizing"
                  name="fertilizing"
                  type="number"
                  defaultValue="30"
                  min="1"
                  required
                />
                <p className="text-xs text-gray-500">How often does it need food?</p>
              </div>
            </div>

            <Button type="submit" className="w-full text-lg py-6">
              Add Plant 🌿
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
