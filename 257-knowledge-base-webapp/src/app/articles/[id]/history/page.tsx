import { getHistory, getArticle } from '@/lib/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default async function HistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) return notFound();

  const history = await getHistory(id);

  return (
    <div className="container max-w-4xl py-10">
      <Link href={`/articles/${id}`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Article
      </Link>

      <h1 className="text-3xl font-bold mb-2">Edit History</h1>
      <p className="text-gray-500 mb-8">Revisions for "{article.title}"</p>

      <div className="space-y-6">
        {history.length === 0 ? (
          <p className="text-gray-500">No history available for this article.</p>
        ) : (
          history.map((entry) => (
            <Card key={entry.id}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">
                    Version from {new Date(entry.changed_at).toLocaleString()}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <span className="font-semibold text-sm text-gray-500">Title:</span> {entry.title}
                </div>
                <div>
                  <span className="font-semibold text-sm text-gray-500">Category:</span> <Badge variant="outline">{entry.category}</Badge>
                </div>
                 <div>
                  <span className="font-semibold text-sm text-gray-500">Content Preview:</span>
                  <p className="text-sm text-gray-600 mt-1 p-2 bg-gray-50 rounded border font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {entry.content}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
