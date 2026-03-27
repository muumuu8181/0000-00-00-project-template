import { getArticle, getRelatedArticles } from '@/lib/actions';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pencil, History, ArrowLeft } from 'lucide-react';

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) return notFound();

  const relatedArticles = await getRelatedArticles(id);

  return (
    <div className="container max-w-6xl py-6">
      <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Articles
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Badge>{article.category}</Badge>
              <span className="text-sm text-gray-500">
                Last updated: {new Date(article.updated_at).toLocaleDateString()}
              </span>
            </div>
            <h1 data-testid="article-title" className="text-4xl font-extrabold tracking-tight lg:text-5xl">
              {article.title}
            </h1>
            <div className="flex flex-wrap gap-2">
              {article.tags.split(',').map(tag => (
                <span key={tag} className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                  #{tag.trim()}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-b py-8 min-h-[400px]">
            <MarkdownRenderer content={article.content} />
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col space-y-2">
              <Link href={`/articles/${id}/edit`}>
                <Button className="w-full" variant="outline">
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Article
                </Button>
              </Link>
              <Link href={`/articles/${id}/history`}>
                <Button className="w-full" variant="ghost">
                  <History className="mr-2 h-4 w-4" />
                  View History
                </Button>
              </Link>
            </CardContent>
          </Card>

          {relatedArticles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Related Articles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {relatedArticles.map(related => (
                  <Link key={related.id} href={`/articles/${related.id}`} className="block group">
                    <h4 className="font-medium group-hover:text-blue-600 group-hover:underline">
                      {related.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {related.content.slice(0, 60)}...
                    </p>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
