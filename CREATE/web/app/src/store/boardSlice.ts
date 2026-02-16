import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Board, List, Card, BoardState, Role, Attachment, Comment } from '../types';
import { v4 as uuidv4 } from 'uuid';

const initialState: BoardState = {
  boards: {},
  lists: {},
  cards: {},
  boardOrder: [],
  activeBoardId: null,
};

// Initial data if state is empty
const loadInitialData = (state: BoardState) => {
  if (state.boardOrder.length === 0) {
    const boardId = uuidv4();
    const listId1 = uuidv4();
    const listId2 = uuidv4();
    const cardId1 = uuidv4();

    state.boards[boardId] = {
      id: boardId,
      title: 'Welcome Board',
      lists: [listId1, listId2],
      createdAt: Date.now(),
    };
    state.lists[listId1] = {
      id: listId1,
      title: 'To Do',
      cards: [cardId1],
      createdAt: Date.now(),
    };
    state.lists[listId2] = {
      id: listId2,
      title: 'Doing',
      cards: [],
      createdAt: Date.now(),
    };
    state.cards[cardId1] = {
      id: cardId1,
      title: 'Try Dragging Me',
      description: 'You can drag cards between lists.',
      labels: [],
      attachments: [],
      comments: [],
      createdAt: Date.now(),
    };
    state.boardOrder = [boardId];
    state.activeBoardId = boardId;
  }
};

export const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    initialize: (state) => {
      loadInitialData(state);
    },
    setActiveBoard: (state, action: PayloadAction<string>) => {
      state.activeBoardId = action.payload;
    },
    addBoard: (state, action: PayloadAction<string>) => {
      const id = uuidv4();
      state.boards[id] = {
        id,
        title: action.payload,
        lists: [],
        createdAt: Date.now(),
      };
      state.boardOrder.push(id);
      state.activeBoardId = id;
    },
    deleteBoard: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      // Cleanup associated lists/cards logic omitted for brevity, but should be here in real app
      delete state.boards[id];
      state.boardOrder = state.boardOrder.filter(bId => bId !== id);
      if (state.activeBoardId === id) {
        state.activeBoardId = state.boardOrder[0] || null;
      }
    },
    addList: (state, action: PayloadAction<{ boardId: string; title: string }>) => {
      const { boardId, title } = action.payload;
      const id = uuidv4();
      state.lists[id] = {
        id,
        title,
        cards: [],
        createdAt: Date.now(),
      };
      state.boards[boardId].lists.push(id);
    },
    addCard: (state, action: PayloadAction<{ listId: string; title: string }>) => {
      const { listId, title } = action.payload;
      const id = uuidv4();
      state.cards[id] = {
        id,
        title,
        description: '',
        labels: [],
        attachments: [],
        comments: [],
        createdAt: Date.now(),
      };
      state.lists[listId].cards.push(id);
    },
    updateCard: (state, action: PayloadAction<Partial<Card> & { id: string }>) => {
      const { id, ...changes } = action.payload;
      if (state.cards[id]) {
        state.cards[id] = { ...state.cards[id], ...changes };
      }
    },
    moveList: (state, action: PayloadAction<{ boardId: string; dragIndex: number; hoverIndex: number }>) => {
      const { boardId, dragIndex, hoverIndex } = action.payload;
      const board = state.boards[boardId];
      if (!board) return;

      const listId = board.lists[dragIndex];
      board.lists.splice(dragIndex, 1);
      board.lists.splice(hoverIndex, 0, listId);
    },
    moveCard: (state, action: PayloadAction<{
      sourceListId: string;
      destListId: string;
      dragIndex: number;
      hoverIndex: number
    }>) => {
      const { sourceListId, destListId, dragIndex, hoverIndex } = action.payload;
      const sourceList = state.lists[sourceListId];
      const destList = state.lists[destListId];

      if (!sourceList || !destList) return;

      // Remove from source
      const [cardId] = sourceList.cards.splice(dragIndex, 1);

      // Add to destination
      destList.cards.splice(hoverIndex, 0, cardId);
    },
    addComment: (state, action: PayloadAction<{ cardId: string; comment: Comment }>) => {
      const { cardId, comment } = action.payload;
      if (state.cards[cardId]) {
        state.cards[cardId].comments.push(comment);
      }
    },
    addAttachment: (state, action: PayloadAction<{ cardId: string; attachment: Attachment }>) => {
        const { cardId, attachment } = action.payload;
        if (state.cards[cardId]) {
            state.cards[cardId].attachments.push(attachment);
        }
    }
  },
});

export const {
  initialize,
  setActiveBoard,
  addBoard,
  deleteBoard,
  addList,
  addCard,
  updateCard,
  moveList,
  moveCard,
  addComment,
  addAttachment
} = boardSlice.actions;

export default boardSlice.reducer;
