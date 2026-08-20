import { createSlice } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    toasts: []
  },
  reducers: {
    showToast: (state, action) => {
      const id = Date.now() + Math.random().toString();
      state.toasts.push({
        id,
        type: action.payload.type || 'info', // success, error, info, warning
        message: action.payload.message || 'Notification'
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    }
  }
});

export const { showToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
