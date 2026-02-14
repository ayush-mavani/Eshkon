/**
 * Redux Toolkit store configuration
 */

import { configureStore } from '@reduxjs/toolkit';
import draftPageReducer from './store/slices/draftPageSlice';
import uiReducer from './store/slices/uiSlice';
import publishReducer from './store/slices/publishSlice';

export const store = configureStore({
  reducer: {
    draftPage: draftPageReducer,
    ui: uiReducer,
    publish: publishReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['draftPage/loadPage/fulfilled'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

