import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '@/types';

type AuthState = {
  user: AuthUser | null;
  ready: boolean;
};

const initialState: AuthState = { user: null, ready: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authResolved(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.ready = true;
    }
  }
});

export const { authResolved } = authSlice.actions;
export default authSlice.reducer;
