'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface DealCardProps {
  deal: {
    id: string;
    title: string;
    value: number;
    contact?: {
      name: string;
    } | null;
  };
  isOverlay?: boolean;
}

export function DealCardContent({ deal, className }: { deal: any, className?: string }) {
  return (
    <Card className={cn("cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow bg-white", className)}>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-medium">{deal.title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="text-xs text-muted-foreground mb-1">
          {deal.contact?.name || 'Unknown Contact'}
        </div>
        <div className="font-bold text-sm">
          ${deal.value.toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DealCard({ deal, isOverlay }: DealCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
    data: { deal },
    disabled: isOverlay,
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined;

  if (isOverlay) {
    return <DealCardContent deal={deal} className="shadow-xl" />;
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn("mb-3 touch-none", isDragging && "opacity-0")}
    >
       <DealCardContent deal={deal} />
    </div>
  );
}
