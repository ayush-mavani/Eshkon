/**
 * Page Renderer Component
 * Renders a page using the section registry
 */

'use client';

import React from 'react';
import type { Page } from '@/types';
import { renderSection } from '@/lib/sectionRegistry';

interface PageRendererProps {
  page: Page;
  isPreview?: boolean;
}

export function PageRenderer({ page, isPreview = false }: PageRendererProps) {
  if (!page || !page.sections || page.sections.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-muted-foreground">No sections to display</p>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen"
      role="main"
      aria-label={page.title}
    >
      <article>
        {page.sections.map((section) => {
          if (!section || !section.type) {
            return null;
          }
          return renderSection(section, isPreview);
        })}
      </article>
    </main>
  );
}

