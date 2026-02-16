import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, Role } from '../types';

interface UserState {
  currentUser: User;
  availableUsers: User[];
}

const mockUsers: User[] = [
  { id: 'u1', name: 'Alice (Admin)', role: 'admin', avatar: '👩' },
  { id: 'u2', name: 'Bob (Viewer)', role: 'viewer', avatar: '👨' },
];

const initialState: UserState = {
  currentUser: mockUsers[0],
  availableUsers: mockUsers,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    switchUser: (state, action: PayloadAction<string>) => {
      const user = state.availableUsers.find(u => u.id === action.payload);
      if (user) {
        state.currentUser = user;
      }
    },
    updateRole: (state, action: PayloadAction<Role>) => {
      state.currentUser.role = action.payload;
    }
  },
});

export const { switchUser, updateRole } = userSlice.actions;
export default userSlice.reducer;
