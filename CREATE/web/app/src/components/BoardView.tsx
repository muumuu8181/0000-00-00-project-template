import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addList } from '../store/boardSlice';
import TaskList from './TaskList';
import { Plus } from 'lucide-react';

interface BoardViewProps {
  boardId: string;
}

const BoardView: React.FC<BoardViewProps> = ({ boardId }) => {
  const dispatch = useAppDispatch();
  const board = useAppSelector((state) => state.board.boards[boardId]);
  const userRole = useAppSelector((state) => state.user.currentUser.role);

  const [newListTitle, setNewListTitle] = useState('');
  const [isAddingList, setIsAddingList] = useState(false);

  if (!board) return null;

  const handleAddList = (e: React.FormEvent) => {
    e.preventDefault();
    if (newListTitle.trim()) {
      dispatch(addList({ boardId, title: newListTitle.trim() }));
      setNewListTitle('');
      setIsAddingList(false);
    }
  };

  return (
    <div className="board-view">
      <div className="board-lists-container">
        {board.lists.map((listId, index) => (
          <TaskList
            key={listId}
            listId={listId}
            index={index}
            boardId={boardId}
          />
        ))}

        {userRole === 'admin' ? (
          <div className="add-list-wrapper">
            {isAddingList ? (
              <form onSubmit={handleAddList} className="add-list-form">
                <input
                  type="text"
                  placeholder="Enter list title..."
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  autoFocus
                />
                <div className="form-actions">
                  <button type="submit" className="add-btn">Add List</button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setIsAddingList(false)}
                  >
                    ✕
                  </button>
                </div>
              </form>
            ) : (
              <button
                className="add-list-btn"
                onClick={() => setIsAddingList(true)}
              >
                <Plus size={16} /> Add another list
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default BoardView;
