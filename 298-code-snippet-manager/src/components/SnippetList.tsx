import { Snippet } from '@/lib/actions';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/CopyButton';
import { CodeBlock } from '@/components/SyntaxHighlighter';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteSnippet } from '@/lib/actions';

interface Props {
  snippets: Snippet[];
}

export function SnippetList({ snippets }: Props) {
  if (snippets.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">No snippets found.</p>
        <Link href="/new">
          <Button className="mt-4" variant="outline">Create your first snippet</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {snippets.map((snippet) => (
        <Card key={snippet.id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex justify-between items-start gap-2">
              <span className="truncate" title={snippet.title}>{snippet.title}</span>
              <div className="flex gap-1 shrink-0">
                <CopyButton text={snippet.code} />
                <Link href={`/${snippet.id}/edit`}>
                  <Button variant="ghost" size="icon">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
                <form action={deleteSnippet.bind(null, snippet.id)}>
                   <Button variant="ghost" size="icon" type="submit">
                     <Trash2 className="h-4 w-4 text-red-500" />
                   </Button>
                </form>
              </div>
            </CardTitle>
            <div className="text-sm text-muted-foreground flex gap-2 flex-wrap">
               <span className="bg-secondary px-2 py-0.5 rounded text-xs border">{snippet.language}</span>
               {snippet.tags && snippet.tags.split(',').map(tag => (
                 <span key={tag} className="bg-accent px-2 py-0.5 rounded text-xs text-accent-foreground border">
                   {tag.trim()}
                 </span>
               ))}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden relative group">
             <div className="max-h-64 overflow-y-auto text-xs rounded-md border">
                <CodeBlock code={snippet.code} language={snippet.language} />
             </div>
             {snippet.description && (
               <p className="mt-2 text-sm text-muted-foreground line-clamp-3" title={snippet.description}>
                 {snippet.description}
               </p>
             )}
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground justify-between">
            <span>{new Date(snippet.created_at).toLocaleDateString()}</span>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
