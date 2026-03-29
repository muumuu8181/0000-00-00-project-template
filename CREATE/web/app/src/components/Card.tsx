import React, { useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { moveCard } from '../store/boardSlice';
import { MessageSquare, Paperclip, Clock } from 'lucide-react';
import { useDrag, useDrop } from 'react-dnd';

interface CardProps {
  cardId: string;
  index: number;
  listId: string;
  onClick: () => void;
}

interface DragItem {
  index: number;
  id: string;
  listId: string;
  type: string;
}

const Card: React.FC<CardProps> = ({ cardId, index, listId, onClick }) => {
  const dispatch = useAppDispatch();
  const card = useAppSelector((state) => state.board.cards[cardId]);
  const userRole = useAppSelector((state) => state.user.currentUser.role);

  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'CARD',
    item: () => {
      return { id: cardId, index, listId, type: 'CARD' };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: userRole === 'admin', // Only admin can drag
  });

  const [, drop] = useDrop<DragItem>({
    accept: 'CARD',
    hover(item: DragItem, monitor) {
      if (!ref.current) {
        return;
      }

      const dragIndex = item.index;
      const hoverIndex = index;
      const sourceListId = item.listId;
      const destListId = listId;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex && sourceListId === destListId) {
        return;
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

      // Determine mouse position
      const clientOffset = monitor.getClientOffset();

      // Get pixels to the top
      const hoverClientY = (clientOffset as any).y - hoverBoundingRect.top;

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY && sourceListId === destListId) {
        return;
      }

      // Dragging upwards
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY && sourceListId === destListId) {
        return;
      }

      // Time to actually perform the action
      dispatch(moveCard({
        sourceListId,
        destListId,
        dragIndex,
        hoverIndex,
      }));

      // Note: we're mutating the monitor item here!
      // Generally it's better to avoid mutations,
      // but it's good here for the sake of performance
      // to avoid expensive index searches.
      item.index = hoverIndex;
      item.listId = destListId;
    },
  });

  if (!card) return null;

  drag(drop(ref));

  return (
    <div
      ref={ref}
      className="card-item"
      onClick={onClick}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="card-title">{card.title}</div>

      <div className="card-badges">
        {card.description && <div className="badge" title="Has description">≡</div>}
        {card.comments.length > 0 && (
          <div className="badge">
            <MessageSquare size={12} /> {card.comments.length}
          </div>
        )}
        {card.attachments.length > 0 && (
          <div className="badge">
            <Paperclip size={12} /> {card.attachments.length}
          </div>
        )}
        {card.dueDate && (
            <div className="badge date-badge">
                <Clock size={12} /> {new Date(card.dueDate).toLocaleDateString()}
            </div>
        )}
      </div>

      <div className="card-labels">
        {card.labels.map((color, index) => (
          <div
            key={index}
            className="card-label"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  );
};

export default Card;
