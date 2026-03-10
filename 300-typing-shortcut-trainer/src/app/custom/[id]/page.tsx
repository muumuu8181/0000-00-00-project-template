"use client";
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getSetById, saveCustomSet } from '@/lib/storage';
import { ShortcutSet, Shortcut } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';

export default function EditCustomSet() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // State for the set being edited
  const [set, setSet] = useState<ShortcutSet | null>(null);

  // State for new shortcut input
  const [newAction, setNewAction] = useState('');
  const [newKeys, setNewKeys] = useState('');

  // UI state
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (id) {
      const found = getSetById(id);
      if (found) {
        setSet(found);
      } else {
        // If not found, redirect to custom list
        router.push('/custom');
      }
    }
  }, [id, router]);

  const handleSaveSet = () => {
    if (set) {
      saveCustomSet(set);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const addShortcut = () => {
    if (!newAction.trim() || !newKeys.trim() || !set) return;

    const newShortcut: Shortcut = {
      id: `sc-${Date.now()}`,
      action: newAction,
      keys: newKeys
    };

    setSet({
      ...set,
      shortcuts: [...set.shortcuts, newShortcut]
    });

    setNewAction('');
    setNewKeys('');
  };

  const removeShortcut = (shortcutId: string) => {
    if (!set) return;
    setSet({
      ...set,
      shortcuts: set.shortcuts.filter(s => s.id !== shortcutId)
    });
  };

  if (!set) {
    return <div className="p-8 text-center">Loading set...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => router.push('/custom')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Edit: {set.name}</h1>
        </div>
        <Button onClick={handleSaveSet} disabled={isSaved}>
            <Save className="mr-2 h-4 w-4" />
            {isSaved ? "Saved!" : "Save Changes"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Shortcut</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="text-sm font-medium mb-1 block">Action</label>
              <Input
                value={newAction}
                onChange={(e) => setNewAction(e.target.value)}
                placeholder="e.g. Save File"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="text-sm font-medium mb-1 block">Keys</label>
              <Input
                value={newKeys}
                onChange={(e) => setNewKeys(e.target.value)}
                placeholder="e.g. Ctrl+S"
              />
            </div>
            <Button onClick={addShortcut} disabled={!newAction.trim() || !newKeys.trim()}>
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Shortcuts ({set.shortcuts.length})</h2>
        {set.shortcuts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg bg-muted/10">
            No shortcuts added yet. Use the form above to add one.
          </div>
        ) : (
          <div className="grid gap-2">
            {set.shortcuts.map((shortcut) => (
              <div
                key={shortcut.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card text-card-foreground shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-8">
                  <span className="font-mono bg-muted px-2 py-1 rounded text-sm font-bold min-w-[100px] text-center">
                    {shortcut.keys}
                  </span>
                  <span className="font-medium">{shortcut.action}</span>
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => removeShortcut(shortcut.id)}
                  className="h-8 w-8"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
