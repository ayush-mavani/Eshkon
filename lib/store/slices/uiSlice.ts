/**
 * Redux slice for UI state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  selectedSectionId: string | null;
  isPreviewMode: boolean;
  sidebarOpen: boolean;
  showPublishDialog: boolean;
}

const initialState: UIState = {
  selectedSectionId: null,
  isPreviewMode: false,
  sidebarOpen: true,
  showPublishDialog: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    selectSection: (state, action: PayloadAction<string | null>) => {
      state.selectedSectionId = action.payload;
    },
    togglePreviewMode: (state) => {
      state.isPreviewMode = !state.isPreviewMode;
    },
    setPreviewMode: (state, action: PayloadAction<boolean>) => {
      state.isPreviewMode = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    showPublishDialog: (state) => {
      state.showPublishDialog = true;
    },
    hidePublishDialog: (state) => {
      state.showPublishDialog = false;
    },
  },
});

export const {
  selectSection,
  togglePreviewMode,
  setPreviewMode,
  toggleSidebar,
  setSidebarOpen,
  showPublishDialog,
  hidePublishDialog,
} = uiSlice.actions;

export default uiSlice.reducer;

