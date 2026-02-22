import { prisma } from '@/lib/db';
import ItemCard from './ItemCard';

interface ReadingListProps {
  status?: string;
}

export default async function ReadingList({ status }: ReadingListProps) {
  const items = await prisma.readingItem.findMany({
    where: {
      status: status ? status : undefined,
    },
    orderBy: {
      updatedAt: 'desc',
    },
  });

  if (items.length === 0) {
    return <p className="text-gray-500 text-center py-8">No items found.</p>;
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
