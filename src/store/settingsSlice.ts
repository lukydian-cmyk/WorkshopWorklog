import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { defaultSettings, readSettings, writeSettings } from '@/storage/settings';
import type { WorkerSettings } from '@/types';

export const loadSettings = createAsyncThunk('settings/load', readSettings);
export const saveSettings = createAsyncThunk(
  'settings/save',
  async (settings: WorkerSettings) => {
    await writeSettings(settings);
    return settings;
  }
);

type SettingsState = {
  value: WorkerSettings;
  loaded: boolean;
  saving: boolean;
};

const initialState: SettingsState = {
  value: defaultSettings,
  loaded: false,
  saving: false
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(loadSettings.fulfilled, (state, action) => {
        state.value = action.payload;
        state.loaded = true;
      })
      .addCase(loadSettings.rejected, (state) => {
        state.loaded = true;
      })
      .addCase(saveSettings.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.value = action.payload;
        state.saving = false;
      })
      .addCase(saveSettings.rejected, (state) => {
        state.saving = false;
      });
  }
});

export default settingsSlice.reducer;
