'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { createSnippet, updateSnippet, type Snippet } from '@/lib/actions';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Snippet' : 'Create Snippet')}
    </Button>
  );
}

interface SnippetFormProps {
  snippet?: Snippet;
}

export function SnippetForm({ snippet }: SnippetFormProps) {
  const isEditing = !!snippet;
  const action = isEditing ? updateSnippet.bind(null, snippet.id) : createSnippet;

  // @ts-ignore - useActionState types might be tricky with bind
  const [state, formAction] = useActionState(action, null);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Snippet' : 'New Snippet'}</CardTitle>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              defaultValue={snippet?.title}
              required
              placeholder="e.g. React Counter Hook"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Input
              id="language"
              name="language"
              defaultValue={snippet?.language}
              required
              placeholder="e.g. typescript, python, css"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input
              id="tags"
              name="tags"
              defaultValue={snippet?.tags}
              placeholder="e.g. react, hooks, frontend"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={snippet?.description}
              placeholder="Brief description of the snippet..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Code</Label>
            <Textarea
              id="code"
              name="code"
              defaultValue={snippet?.code}
              required
              className="font-mono h-64"
              placeholder="// Your code here"
            />
          </div>

          {state?.message && (
            <p className="text-red-500 text-sm">{state.message}</p>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
            <Button variant="outline" type="button" onClick={() => window.history.back()}>
                Cancel
            </Button>
          <SubmitButton isEditing={isEditing} />
        </CardFooter>
      </form>
    </Card>
  );
}
