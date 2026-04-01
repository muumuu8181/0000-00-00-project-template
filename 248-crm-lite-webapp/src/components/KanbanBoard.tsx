'use client';

import { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor, closestCorners } from '@dnd-kit/core';
import { updateDealStatus } from '@/app/actions/deals';
import Column from './Column';
import DealCard from './DealCard';

const COLUMNS = ['NEW', 'QUALIFIED', 'NEGOTIATION', 'WON', 'LOST'];

export default function KanbanBoard({ initialDeals }: { initialDeals: any[] }) {
  const [deals, setDeals] = useState(initialDeals);
  const [activeDeal, setActiveDeal] = useState<any>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const deal = deals.find(d => d.id === active.id);
    setActiveDeal(deal);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    // Reset active deal first to remove overlay? No, usually after logic or simultaneously.
    // If we update state first, the overlay disappears.

    if (!over) {
      setActiveDeal(null);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    // If dropped on a column
    // Since only columns are droppable, over.id should be a column ID.
    let newStatus = COLUMNS.includes(overId) ? overId : null;

    if (newStatus) {
       const deal = deals.find(d => d.id === activeId);
       if (deal && deal.status !== newStatus) {
         // Optimistic update
         const newDeals = deals.map(d =>
           d.id === activeId ? { ...d, status: newStatus } : d
         );
         setDeals(newDeals);

         // Call server action
         try {
           await updateDealStatus(activeId, newStatus);
         } catch (error) {
           console.error("Failed to update deal status", error);
           // Revert on error?
           setDeals(deals);
         }
       }
    }
    setActiveDeal(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
       <div className="flex h-full gap-4 pb-4">
         {COLUMNS.map(columnId => (
           <Column
             key={columnId}
             id={columnId}
             title={columnId}
             deals={deals.filter(d => d.status === columnId)}
           />
         ))}
       </div>
       <DragOverlay>
         {activeDeal ? (
            <div className="w-72">
              <DealCard deal={activeDeal} isOverlay />
            </div>
         ) : null}
       </DragOverlay>
    </DndContext>
  );
}
