"use client";
import { useState, useEffect } from 'react';
import { getCustomSets, saveCustomSet, deleteCustomSet } from '@/lib/storage';
import { ShortcutSet } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Plus, Trash2, Edit, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CustomSetsPage() {
  const [sets, setSets] = useState<ShortcutSet[]>([]);
  const [newSetName, setNewSetName] = useState('');
  const router = useRouter();

  useEffect(() => {
    setSets(getCustomSets());
  }, []);

  const handleCreate = () => {
    if (!newSetName.trim()) return;
    const newSet: ShortcutSet = {
      id: `custom-${Date.now()}`,
      name: newSetName,
      platform: 'custom',
      shortcuts: []
    };
    saveCustomSet(newSet);
    setSets(getCustomSets());
    setNewSetName('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this set?')) {
      deleteCustomSet(id);
      setSets(getCustomSets());
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Custom Shortcut Sets</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create New Set</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Input
            placeholder="Set Name (e.g. My IntelliJ Shortcuts)"
            value={newSetName}
            onChange={(e) => setNewSetName(e.target.value)}
          />
          <Button onClick={handleCreate} disabled={!newSetName.trim()}>
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sets.map(set => (
          <Card key={set.id} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="truncate" title={set.name}>{set.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{set.shortcuts.length} shortcuts</p>
            </CardHeader>
            <CardFooter className="flex justify-end gap-2">
              <Link href={`/custom/${set.id}`}>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              </Link>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(set.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
        {sets.length === 0 && (
            <div className="text-center col-span-full py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                No custom sets yet. Create one above!
            </div>
        )}
      </div>
    </div>
  );
}
