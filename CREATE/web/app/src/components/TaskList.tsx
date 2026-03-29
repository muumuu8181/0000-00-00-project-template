import React, { useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addCard, moveCard, moveList } from '../store/boardSlice';
import Card from './Card';
import { Plus } from 'lucide-react';
import { useDrag, useDrop } from 'react-dnd';

interface TaskListProps {
  listId: string;
  index: number;
  boardId: string;
}

interface DragItem {
  index: number;
  id: string;
  listId?: string; // For Card
  type: string;
}

const TaskList: React.FC<TaskListProps> = ({ listId, index, boardId }) => {
  const dispatch = useAppDispatch();
  const list = useAppSelector((state) => state.board.lists[listId]);
  const userRole = useAppSelector((state) => state.user.currentUser.role);

  const [newCardTitle, setNewCardTitle] = useState('');
  const [isAddingCard, setIsAddingCard] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Drag Source for List (reordering lists)
  const [{ isDragging }, drag] = useDrag({
    type: 'LIST',
    item: { type: 'LIST', id: listId, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: userRole === 'admin',
  });

  // Drop Target for List (reordering lists)
  const [, dropList] = useDrop<DragItem>({
    accept: 'LIST',
    hover(item: DragItem) {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) return;

      dispatch(moveList({
        boardId,
        dragIndex,
        hoverIndex,
      }));
      item.index = hoverIndex;
    },
  });

  // Drop Target for Card (moving card to empty list)
  const [{ isOver }, dropCard] = useDrop<DragItem, void, { isOver: boolean }>({
    accept: 'CARD',
    drop: (item: DragItem, monitor) => {
      // If the list is empty, we handle the drop here.
      // If it's not empty, Card's hover usually handles it, unless we drop at the very bottom area.
      // But for simplicity, let's just handle "dropped on empty list".
      if (list.cards.length === 0) {
        dispatch(moveCard({
          sourceListId: item.listId!,
          destListId: listId,
          dragIndex: item.index,
          hoverIndex: 0,
        }));
        item.listId = listId;
        item.index = 0;
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  // Initialize drag/drop refs
  drag(dropList(dropCard(ref)));

  if (!list) return null;

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCardTitle.trim()) {
      dispatch(addCard({ listId, title: newCardTitle.trim() }));
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  const handleCardClick = (cardId: string) => {
    // Dispatch event for modal
    const event = new CustomEvent('open-card-modal', { detail: cardId });
    window.dispatchEvent(event);
  };

  return (
    <div
      ref={ref}
      className="list-container"
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="list-header">
        <h3>{list.title}</h3>
        <span className="card-count">{list.cards.length}</span>
      </div>

      <div
        className="list-cards"
        style={{
          minHeight: '50px',
          backgroundColor: isOver && list.cards.length === 0 ? '#e2e4e9' : 'transparent',
          flexGrow: 1
        }}
      >
        {list.cards.map((cardId, idx) => (
          <Card
            key={cardId}
            cardId={cardId}
            index={idx}
            listId={listId}
            onClick={() => handleCardClick(cardId)}
          />
        ))}
      </div>

      {userRole === 'admin' ? (
        <div className="list-footer">
          {isAddingCard ? (
            <form onSubmit={handleAddCard} className="add-card-form">
              <textarea
                placeholder="Enter a title for this card..."
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddCard(e);
                  }
                  if (e.key === 'Escape') setIsAddingCard(false);
                }}
              />
              <div className="form-actions">
                <button type="submit" className="add-btn">Add Card</button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setIsAddingCard(false)}
                >
                  ✕
                </button>
              </div>
            </form>
          ) : (
            <button
              className="add-card-btn"
              onClick={() => setIsAddingCard(true)}
            >
              <Plus size={16} /> Add a card
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default TaskList;
