/**
 * Studio route: /studio/[slug]
 * WYSIWYG-lite editor with Redux state management
 */

'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { StudioEditor } from '@/components/StudioEditor';
import { useAppDispatch } from '@/lib/store/hooks';
import { loadPage, setLoading, setError } from '@/lib/store/slices/draftPageSlice';
import { loadDraft, saveDraft } from '@/lib/persistence';

export default function StudioPage() {
  const params = useParams();
  const slug = params.slug as string;
  const dispatch = useAppDispatch();

  useEffect(() => {
    async function loadPageData() {
      dispatch(setLoading(true));
      try {
        // Try loading from localStorage first (draft)
        const draft = loadDraft();
        if (draft && draft.slug === slug) {
          dispatch(loadPage(draft));
          dispatch(setLoading(false));
          return;
        }

        // Load from Contentful via API route
        const response = await fetch(`/api/pages/${slug}?draft=true`);
        if (!response.ok) {
          if (response.status === 404) {
            dispatch(setError('Page not found'));
          } else if (response.status === 400) {
            const errorData = await response.json();
            // Show helpful message for content type errors
            if (errorData.error === 'Content type not found') {
              dispatch(setError(
                errorData.message || 'Content type not found in Contentful. Please check CONTENTFUL_CONTENT_MODEL.md for setup instructions.'
              ));
            } else {
              dispatch(setError(errorData.message || errorData.details || 'Failed to load page'));
            }
          } else {
            const errorData = await response.json();
            dispatch(setError(errorData.message || 'Failed to load page'));
          }
          return;
        }
        
        const data = await response.json();
        if (data.page) {
          dispatch(loadPage(data.page));
          saveDraft(data.page);
        } else {
          dispatch(setError('Page not found'));
        }
      } catch (error) {
        dispatch(setError(error instanceof Error ? error.message : 'Failed to load page'));
      } finally {
        dispatch(setLoading(false));
      }
    }

    if (slug) {
      loadPageData();
    }
  }, [slug, dispatch]);

  return (
    <ErrorBoundary>
      <StudioEditor slug={slug} />
    </ErrorBoundary>
  );
}

