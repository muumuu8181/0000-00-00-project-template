import { getSnippetById } from '@/lib/actions';
import { SnippetForm } from '@/components/SnippetForm';
import { notFound } from 'next/navigation';

export default async function EditSnippetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const snippet = await getSnippetById(parseInt(id));

  if (!snippet) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <SnippetForm snippet={snippet} />
    </div>
  );
}
