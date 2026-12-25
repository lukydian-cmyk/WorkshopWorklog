import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { readActiveSession, removeActiveSession, writeActiveSession } from '@/storage/settings';
import type { ActiveSession } from '@/types';

export const restoreActiveSession = createAsyncThunk('session/restore', readActiveSession);
export const persistActiveSession = createAsyncThunk(
  'session/persist',
  async (session: ActiveSession) => {
    await writeActiveSession(session);
    return session;
  }
);
export const finishActiveSession = createAsyncThunk('session/finish', async () => {
  await removeActiveSession();
});

type SessionState = {
  active: ActiveSession | null;
  restored: boolean;
};

const initialState: SessionState = { active: null, restored: false };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(restoreActiveSession.fulfilled, (state, action) => {
        state.active = action.payload;
        state.restored = true;
      })
      .addCase(restoreActiveSession.rejected, (state) => {
        state.restored = true;
      })
      .addCase(persistActiveSession.fulfilled, (state, action) => {
        state.active = action.payload;
      })
      .addCase(finishActiveSession.fulfilled, (state) => {
        state.active = null;
      });
  }
});

export default sessionSlice.reducer;
