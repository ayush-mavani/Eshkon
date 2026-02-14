/**
 * Studio Editor Component
 * WYSIWYG-lite editor interface
 */

'use client';

import React, { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { selectSection, togglePreviewMode, setSidebarOpen } from '@/lib/store/slices/uiSlice';
import { updateSectionProps, updatePageTitle, addSection, removeSection, reorderSections } from '@/lib/store/slices/draftPageSlice';
import { saveDraft } from '@/lib/persistence';
import { PageRenderer } from '@/components/PageRenderer';
import { StudioSidebar } from '@/components/StudioSidebar';
import { StudioToolbar } from '@/components/StudioToolbar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StudioEditorProps {
  slug: string;
}

export function StudioEditor({ slug }: StudioEditorProps) {
  const dispatch = useAppDispatch();
  const currentPage = useAppSelector((state) => state.draftPage.currentPage);
  const isLoading = useAppSelector((state) => state.draftPage.isLoading);
  const error = useAppSelector((state) => state.draftPage.error);
  const isPreviewMode = useAppSelector((state) => state.ui.isPreviewMode);
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);
  const selectedSectionId = useAppSelector((state) => state.ui.selectedSectionId);

  // Auto-save draft
  useEffect(() => {
    if (currentPage) {
      saveDraft(currentPage);
    }
  }, [currentPage]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading page...</p>
      </div>
    );
  }

  if (!currentPage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-2xl text-center">
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-lg">
              <p className="text-destructive font-semibold mb-2">Error Loading Page</p>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              {error.includes('Content type') && (
                <div className="mt-4 text-left bg-background p-4 rounded border">
                  <p className="text-sm font-semibold mb-2">Quick Fix:</p>
                  <ol className="text-sm list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Go to <a href="https://app.contentful.com/spaces/uupzedad5023/content-model" target="_blank" rel="noopener noreferrer" className="text-primary underline">Contentful Content Model</a></li>
                    <li>Create a content type named <code className="bg-muted px-1 rounded">page</code></li>
                    <li>Add fields: <code className="bg-muted px-1 rounded">slug</code>, <code className="bg-muted px-1 rounded">title</code>, <code className="bg-muted px-1 rounded">sections</code></li>
                    <li>See <code className="bg-muted px-1 rounded">QUICK_FIX.md</code> for detailed steps</li>
                  </ol>
                </div>
              )}
            </div>
          )}
          {!error && (
            <p className="text-destructive mb-4">Page not found</p>
          )}
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  const handleSaveDraft = async () => {
    if (!currentPage) return;

    try {
      const response = await fetch('/api/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: currentPage }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save draft');
      }

      // Show success message (you can add a toast notification here)
      alert('Draft saved successfully!');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to save draft');
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <StudioToolbar
        page={currentPage}
        onTogglePreview={() => dispatch(togglePreviewMode())}
        onToggleSidebar={() => dispatch(setSidebarOpen(!sidebarOpen))}
        onSaveDraft={handleSaveDraft}
      />
      <div className="flex-1 flex overflow-hidden">
        {sidebarOpen && (
          <StudioSidebar
            page={currentPage}
            selectedSectionId={selectedSectionId}
            onSelectSection={(id) => dispatch(selectSection(id))}
            onUpdateTitle={(title) => dispatch(updatePageTitle(title))}
            onUpdateSectionProps={(sectionId, props) =>
              dispatch(updateSectionProps({ sectionId, props }))
            }
            onAddSection={(section) => dispatch(addSection(section))}
            onRemoveSection={(id) => dispatch(removeSection(id))}
            onReorderSections={(order) => dispatch(reorderSections(order))}
          />
        )}
        <div
          className={cn(
            "flex-1 overflow-auto",
            !isPreviewMode && "border-l-2 border-border"
          )}
        >
          {isPreviewMode ? (
            <PageRenderer page={currentPage} isPreview={true} />
          ) : (
            <div className="p-8">
              <PageRenderer page={currentPage} isPreview={false} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

