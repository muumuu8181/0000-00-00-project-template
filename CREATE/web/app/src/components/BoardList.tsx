import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addBoard, deleteBoard, setActiveBoard } from '../store/boardSlice';
import { Trash2, Plus, Layout } from 'lucide-react';

const BoardList: React.FC = () => {
  const dispatch = useAppDispatch();
  const boards = useAppSelector((state) => state.board.boards);
  const boardOrder = useAppSelector((state) => state.board.boardOrder);
  const activeBoardId = useAppSelector((state) => state.board.activeBoardId);
  const userRole = useAppSelector((state) => state.user.currentUser.role);

  const [newBoardTitle, setNewBoardTitle] = useState('');

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBoardTitle.trim()) {
      dispatch(addBoard(newBoardTitle.trim()));
      setNewBoardTitle('');
    }
  };

  const handleDeleteBoard = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this board?')) {
      dispatch(deleteBoard(id));
    }
  };

  return (
    <div className="board-sidebar">
      <div className="sidebar-header">
        <h2><Layout size={20} /> My Boards</h2>
      </div>

      <div className="board-list">
        {boardOrder.map((id) => {
          const board = boards[id];
          if (!board) return null;

          return (
            <div
              key={id}
              className={`board-item ${activeBoardId === id ? 'active' : ''}`}
              onClick={() => dispatch(setActiveBoard(id))}
            >
              <span className="board-title">{board.title}</span>
              {userRole === 'admin' && (
                <button
                  className="delete-btn"
                  onClick={(e) => handleDeleteBoard(e, id)}
                  title="Delete Board"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {userRole === 'admin' && (
        <form onSubmit={handleCreateBoard} className="create-board-form">
          <input
            type="text"
            placeholder="New Board Name..."
            value={newBoardTitle}
            onChange={(e) => setNewBoardTitle(e.target.value)}
          />
          <button type="submit" disabled={!newBoardTitle.trim()}>
            <Plus size={16} />
          </button>
        </form>
      )}
    </div>
  );
};

export default BoardList;
