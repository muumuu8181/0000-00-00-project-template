import AddItemForm from '@/components/AddItemForm';
import ReadingList from '@/components/ReadingList';
import Stats from '@/components/Stats';
import Link from 'next/link';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const currentStatus = status || 'to-read';

  return (
    <div>
      <Stats />

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
            <div className="flex border-b mb-4">
                {['to-read', 'reading', 'done'].map((s) => (
                    <Link
                        key={s}
                        href={`/?status=${s}`}
                        className={`px-4 py-2 capitalize border-b-2 transition-colors ${
                            currentStatus === s
                                ? 'border-blue-500 text-blue-600 font-medium'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {s.replace('-', ' ')}
                    </Link>
                ))}
            </div>

            <ReadingList status={currentStatus} />
        </div>

        <div className="md:col-span-1">
            <div className="sticky top-4">
                <AddItemForm />
            </div>
        </div>
      </div>
    </div>
  );
}
