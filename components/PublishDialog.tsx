/**
 * Publish Dialog Component
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { hidePublishDialog } from '@/lib/store/slices/uiSlice';
import { setPublishing, setPublishError, setPublishDiff } from '@/lib/store/slices/publishSlice';
import { Button } from '@/components/ui/button';
import { calculateSemVerDiff, calculateNextVersion } from '@/lib/semver';
import type { Page } from '@/types';

export function PublishDialog() {
  const dispatch = useAppDispatch();
  const currentPage = useAppSelector((state) => state.draftPage.currentPage);
  const isPublishing = useAppSelector((state) => state.publish.isPublishing);
  const publishError = useAppSelector((state) => state.publish.publishError);
  const [lastRelease, setLastRelease] = useState<Page | null>(null);
  const [nextVersion, setNextVersion] = useState<string>('1.0.0');

  useEffect(() => {
    if (currentPage) {
      // Load last release (in production, this would be from API)
      // For now, we'll check localStorage or fetch from releases directory
      const diff = calculateSemVerDiff(lastRelease, currentPage);
      const currentVersion = lastRelease ? '1.0.0' : null; // TODO: Load from API
      const version = calculateNextVersion(currentVersion, diff);
      setNextVersion(version);
      dispatch(setPublishDiff(diff));
    }
  }, [currentPage, lastRelease, dispatch]);

  const handlePublish = async () => {
    if (!currentPage) {
      dispatch(setPublishError('No page data available'));
      return;
    }

    dispatch(setPublishing(true));
    dispatch(setPublishError(null));
    
    try {
      const response = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: currentPage }),
      });

      const data = await response.json().catch(() => ({ error: 'Failed to parse response' }));

      if (!response.ok) {
        const errorMessage = data.error || data.message || `HTTP ${response.status}: Failed to publish`;
        throw new Error(errorMessage);
      }

      // Success
      dispatch(hidePublishDialog());
      alert(`Page published successfully! Version: ${data.version || '1.0.0'}`);
      // Reset draft after successful publish
      window.location.reload();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to publish';
      dispatch(setPublishError(errorMessage));
      console.error('Publish error:', error);
    } finally {
      dispatch(setPublishing(false));
    }
  };

  if (!currentPage) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border rounded-lg p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold mb-4">Publish Page</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Version</p>
            <p className="text-lg font-semibold">{nextVersion}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Changes</p>
            <ul className="list-disc list-inside text-sm space-y-1">
              {currentPage.sections.map((section) => (
                <li key={section.id}>{section.type}</li>
              ))}
            </ul>
          </div>
          {publishError && (
            <div className="p-3 bg-destructive/10 border border-destructive rounded text-sm text-destructive">
              {publishError}
            </div>
          )}
        </div>
        <div className="flex gap-2 mt-6">
          <Button
            variant="outline"
            onClick={() => dispatch(hidePublishDialog())}
            disabled={isPublishing}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isPublishing}
          >
            {isPublishing ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  );
}

