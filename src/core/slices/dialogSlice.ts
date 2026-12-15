import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthDialogState, AuthMode, AuthNotice } from '../../types/auth';

const initialState: AuthDialogState = {
  isOpen: false,
  mode: 'login',
  notice: null,
};

const dialogSlice = createSlice({
  name: 'dialog',
  initialState,
  reducers: {
    openAuthDialog: (state, action: PayloadAction<{ mode: AuthMode; notice?: AuthNotice }>) => {
      state.isOpen = true;
      state.mode = action.payload.mode;
      state.notice = action.payload.notice ?? null;
    },
    closeAuthDialog: (state) => {
      state.isOpen = false;
    },
    switchAuthMode: (state, action: PayloadAction<AuthMode>) => {
      state.mode = action.payload;
      state.notice = null;
    },
  },
});

export const { openAuthDialog, closeAuthDialog, switchAuthMode } = dialogSlice.actions;
export default dialogSlice.reducer; 