/**
 * Studio Toolbar Component
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { showPublishDialog } from '@/lib/store/slices/uiSlice';
import { Button } from '@/components/ui/button';
import { PublishDialog } from '@/components/PublishDialog';
import { UserMenu } from '@/components/UserMenu';
import { Eye, EyeOff, Menu, Save, FileText } from 'lucide-react';
import type { UserRole } from '@/types';

interface StudioToolbarProps {
  page: { title: string; slug: string };
  onTogglePreview: () => void;
  onToggleSidebar: () => void;
  onSaveDraft?: () => void;
}

export function StudioToolbar({ page, onTogglePreview, onToggleSidebar, onSaveDraft }: StudioToolbarProps) {
  const dispatch = useAppDispatch();
  const isPreviewMode = useAppSelector((state) => state.ui.isPreviewMode);
  const showPublish = useAppSelector((state) => state.ui.showPublishDialog);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          setUserRole(data.user.role);
        }
      } catch {
        // Not authenticated
      }
    }
    loadUser();
  }, []);

  const isEditor = userRole === 'editor';
  const isPublisher = userRole === 'publisher';

  const handleSaveDraft = async () => {
    if (!onSaveDraft) return;
    
    setIsSaving(true);
    try {
      await onSaveDraft();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="h-14 border-b flex items-center justify-between px-4 bg-background">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">{page.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={onTogglePreview}
            aria-label={isPreviewMode ? 'Exit preview mode' : 'Enter preview mode'}
          >
            {isPreviewMode ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Edit Mode
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </>
            )}
          </Button>
          {isEditor && onSaveDraft && (
            <Button
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isSaving}
            >
              <FileText className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Draft'}
            </Button>
          )}
          {isPublisher && (
            <Button
              variant="outline"
              onClick={() => dispatch(showPublishDialog())}
            >
              <Save className="h-4 w-4 mr-2" />
              Publish
            </Button>
          )}
          <UserMenu />
        </div>
      </div>
      {showPublish && <PublishDialog />}
    </>
  );
}

