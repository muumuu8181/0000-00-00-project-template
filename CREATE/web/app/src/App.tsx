import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { initialize } from './store/boardSlice';
import BoardList from './components/BoardList';
import BoardView from './components/BoardView';
import CardModal from './components/CardModal';
import { switchUser } from './store/userSlice';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const activeBoardId = useAppSelector((state) => state.board.activeBoardId);
  const boards = useAppSelector((state) => state.board.boards);
  const currentUser = useAppSelector((state) => state.user.currentUser);
  const availableUsers = useAppSelector((state) => state.user.availableUsers);
  const [editingCardId, setEditingCardId] = React.useState<string | null>(null);

  useEffect(() => {
    dispatch(initialize());

    const handleOpenModal = (e: Event) => {
      const customEvent = e as CustomEvent;
      setEditingCardId(customEvent.detail);
    };

    window.addEventListener('open-card-modal', handleOpenModal);
    return () => window.removeEventListener('open-card-modal', handleOpenModal);
  }, [dispatch]);

  const activeBoard = activeBoardId ? boards[activeBoardId] : null;

  return (
    <>
      <BoardList />
      <div className="main-content">
        <div className="top-bar">
          <h2>{activeBoard ? activeBoard.title : 'Select a Board'}</h2>
          <div className="user-switcher">
            <span style={{ marginRight: '10px' }}>
              {currentUser.avatar} {currentUser.name}
            </span>
            <select
              value={currentUser.id}
              onChange={(e) => dispatch(switchUser(e.target.value))}
              style={{ padding: '4px', borderRadius: '4px' }}
            >
              {availableUsers.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ flexGrow: 1, overflow: 'hidden' }}>
          <DndProvider backend={HTML5Backend}>
            {activeBoard ? (
              <BoardView boardId={activeBoard.id} />
            ) : (
              <div style={{ textAlign: 'center', marginTop: '50px', color: '#666' }}>
                Select or create a board to get started.
              </div>
            )}
          </DndProvider>
        </div>
      </div>
      {editingCardId && (
        <CardModal
          cardId={editingCardId}
          onClose={() => setEditingCardId(null)}
        />
      )}
    </>
  );
};

export default App;
