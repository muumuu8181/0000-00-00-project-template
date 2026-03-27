import { getArticles, getAllCategories } from '@/lib/actions';
import Search from '@/components/Search';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    category?: string;
  }>;
}) {
  const { query = '', category = '' } = await searchParams;

  const articles = await getArticles(query, category);
  const categories = await getAllCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
        <div className="flex-1">
          <Search placeholder="Search articles..." />
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0">
          <Link href="/">
            <Badge variant={!category ? "default" : "secondary"} className="cursor-pointer whitespace-nowrap">
              All
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat} href={`/?category=${cat}`}>
              <Badge variant={category === cat ? "default" : "secondary"} className="cursor-pointer whitespace-nowrap">
                {cat}
              </Badge>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-500">
            No articles found.
          </div>
        ) : (
          articles.map((article) => (
            <Link key={article.id} href={`/articles/${article.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="mb-2">{article.category}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-gray-500 line-clamp-3">
                    {article.content.slice(0, 150)}...
                  </p>
                </CardContent>
                <CardFooter className="text-xs text-gray-400 flex justify-between items-center mt-auto">
                  <span>Updated {formatDate(article.updated_at)}</span>
                  <div className="flex gap-1">
                    {article.tags.split(',').slice(0, 2).map(tag => (
                      <span key={tag} className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] text-gray-600">
                         #{tag.trim()}
                      </span>
                    ))}
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
