'use client';

import { useDroppable } from '@dnd-kit/core';
import { cn } from '@/lib/utils';
import DealCard from './DealCard';

interface ColumnProps {
  id: string;
  title: string;
  deals: any[];
}

export default function Column({ id, title, deals }: ColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "bg-slate-100 p-4 rounded-lg w-72 flex-shrink-0 h-full overflow-y-auto min-h-[500px]",
        isOver && "bg-slate-200"
      )}
    >
      <h3 className="font-semibold mb-4 text-sm text-slate-700 uppercase tracking-wide flex justify-between">
        {title} <span className="bg-slate-200 px-2 py-0.5 rounded-full text-xs">{deals.length}</span>
      </h3>
      <div className="space-y-3">
        {deals.map(deal => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </div>
    </div>
  );
}
