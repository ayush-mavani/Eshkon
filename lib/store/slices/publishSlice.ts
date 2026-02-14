/**
 * Redux slice for publish flow state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { Release, PublishDiff } from '@/types';

interface PublishState {
  isPublishing: boolean;
  publishError: string | null;
  lastRelease: Release | null;
  publishDiff: PublishDiff | null;
}

const initialState: PublishState = {
  isPublishing: false,
  publishError: null,
  lastRelease: null,
  publishDiff: null,
};

const publishSlice = createSlice({
  name: 'publish',
  initialState,
  reducers: {
    setPublishing: (state, action: PayloadAction<boolean>) => {
      state.isPublishing = action.payload;
      if (action.payload) {
        state.publishError = null;
      }
    },
    setPublishError: (state, action: PayloadAction<string | null>) => {
      state.publishError = action.payload;
      state.isPublishing = false;
    },
    setLastRelease: (state, action: PayloadAction<Release | null>) => {
      state.lastRelease = action.payload;
    },
    setPublishDiff: (state, action: PayloadAction<PublishDiff | null>) => {
      state.publishDiff = action.payload;
    },
    resetPublish: (state) => {
      state.isPublishing = false;
      state.publishError = null;
      state.publishDiff = null;
    },
  },
});

export const {
  setPublishing,
  setPublishError,
  setLastRelease,
  setPublishDiff,
  resetPublish,
} = publishSlice.actions;

export default publishSlice.reducer;

