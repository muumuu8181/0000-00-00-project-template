import { getArticle, updateArticle } from '@/lib/actions';
import { ArticleForm } from '@/components/ArticleForm';
import { notFound, redirect } from 'next/navigation';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) return notFound();

  async function handleSubmit(data: { title: string; category: string; tags: string; content: string }) {
    'use server';
    await updateArticle(id, data);
    redirect(`/articles/${id}`);
  }

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="text-3xl font-bold mb-6">Edit Article</h1>
      <ArticleForm
        initialData={article}
        onSubmit={handleSubmit}
        isEditing
      />
    </div>
  );
}
