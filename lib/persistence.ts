/**
 * Draft persistence utilities
 * Saves draft to localStorage for reload safety
 */

import type { Page } from '@/types';

const DRAFT_STORAGE_KEY = 'page-studio-draft';

export function saveDraft(page: Page): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(page));
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export function loadDraft(): Page | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!stored) return null;
    
    return JSON.parse(stored) as Page;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

