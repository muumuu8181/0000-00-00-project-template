import prisma from '@/lib/prisma';
import KanbanBoard from '@/components/KanbanBoard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function DealsPage() {
  const deals = await prisma.deal.findMany({
    include: { contact: true },
  });

  const serializableDeals = deals.map(deal => ({
    ...deal,
    createdAt: deal.createdAt.toISOString(),
    updatedAt: deal.updatedAt.toISOString(),
    contact: deal.contact ? {
      ...deal.contact,
      createdAt: deal.contact.createdAt.toISOString(),
      updatedAt: deal.contact.updatedAt.toISOString(),
    } : null
  }));

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Deals Pipeline</h1>
        <Link href="/deals/new">
          <Button>Add Deal</Button>
        </Link>
      </div>
      <div className="flex-1 overflow-x-auto pb-4">
        <KanbanBoard initialDeals={serializableDeals} />
      </div>
    </div>
  );
}
