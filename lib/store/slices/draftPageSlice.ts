/**
 * Redux slice for draft page state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Page, Section } from '@/types';

interface DraftPageState {
  currentPage: Page | null;
  isLoading: boolean;
  error: string | null;
  lastSaved: string | null;
}

const initialState: DraftPageState = {
  currentPage: null,
  isLoading: false,
  error: null,
  lastSaved: null,
};

const draftPageSlice = createSlice({
  name: 'draftPage',
  initialState,
  reducers: {
    loadPage: (state, action: PayloadAction<Page>) => {
      state.currentPage = action.payload;
      state.error = null;
      state.lastSaved = new Date().toISOString();
    },
    updatePageTitle: (state, action: PayloadAction<string>) => {
      if (state.currentPage) {
        state.currentPage.title = action.payload;
        state.lastSaved = new Date().toISOString();
      }
    },
    addSection: (state, action: PayloadAction<Section>) => {
      if (state.currentPage) {
        state.currentPage.sections.push(action.payload);
        state.lastSaved = new Date().toISOString();
      }
    },
    removeSection: (state, action: PayloadAction<string>) => {
      if (state.currentPage) {
        state.currentPage.sections = state.currentPage.sections.filter(
          (s) => s.id !== action.payload
        );
        state.lastSaved = new Date().toISOString();
      }
    },
    reorderSections: (state, action: PayloadAction<string[]>) => {
      if (state.currentPage) {
        const orderMap = new Map(action.payload.map((id, index) => [id, index]));
        state.currentPage.sections.sort((a, b) => {
          const aIndex = orderMap.get(a.id) ?? Infinity;
          const bIndex = orderMap.get(b.id) ?? Infinity;
          return aIndex - bIndex;
        });
        state.lastSaved = new Date().toISOString();
      }
    },
    updateSectionProps: (
      state,
      action: PayloadAction<{ sectionId: string; props: Record<string, unknown> }>
    ) => {
      if (state.currentPage) {
        const section = state.currentPage.sections.find(
          (s) => s.id === action.payload.sectionId
        );
        if (section) {
          section.props = { ...section.props, ...action.payload.props };
          state.lastSaved = new Date().toISOString();
        }
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetDraft: (state) => {
      state.currentPage = null;
      state.error = null;
      state.lastSaved = null;
    },
  },
});

export const {
  loadPage,
  updatePageTitle,
  addSection,
  removeSection,
  reorderSections,
  updateSectionProps,
  setLoading,
  setError,
  resetDraft,
} = draftPageSlice.actions;

export default draftPageSlice.reducer;

