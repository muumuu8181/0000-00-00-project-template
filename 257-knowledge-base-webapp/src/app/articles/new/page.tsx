import { ArticleForm } from '@/components/ArticleForm';
import { createArticle } from '@/lib/actions';
import { redirect } from 'next/navigation';

export default function NewArticlePage() {
  async function handleSubmit(data: { title: string; category: string; tags: string; content: string }) {
    'use server';
    const id = await createArticle(data);
    redirect(`/articles/${id}`);
  }

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="text-3xl font-bold mb-6">Create New Article</h1>
      <ArticleForm onSubmit={handleSubmit} />
    </div>
  );
}
