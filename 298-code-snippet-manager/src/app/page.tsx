import { getSnippets } from '@/lib/actions';
import { SnippetList } from '@/components/SnippetList';
import { Search } from '@/components/Search';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Download, Plus } from 'lucide-react';
import { Suspense } from 'react';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = (await searchParams).q;
  const snippets = await getSnippets(query);

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold">Code Snippets</h1>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Suspense fallback={<div className="w-full max-w-sm h-10 bg-muted rounded animate-pulse" />}>
            <Search />
          </Suspense>
          <Link href="/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New
            </Button>
          </Link>
          <a href="/api/export" target="_blank" rel="noopener noreferrer">
             <Button variant="outline" size="icon" title="Export JSON">
                <Download className="h-4 w-4" />
             </Button>
          </a>
        </div>
      </div>

      <SnippetList snippets={snippets} />
    </div>
  );
}
