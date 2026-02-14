/**
 * Fallback component for unsupported section types
 */

'use client';

import React from 'react';
import { SectionComponentProps } from '@/lib/sectionRegistry';

export function UnsupportedSection({ section }: SectionComponentProps) {
  return (
    <section
      className="py-8 px-4 border-2 border-destructive bg-destructive/10"
      role="alert"
      aria-live="polite"
    >
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold text-destructive mb-2">
          Unsupported Section Type
        </h2>
        <p className="text-muted-foreground">
          The section type &quot;{section.type}&quot; is not supported.
          Please check your page definition or update the section registry.
        </p>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium">
            Section Details
          </summary>
          <pre className="mt-2 p-4 bg-muted rounded text-xs overflow-auto">
            {JSON.stringify(section, null, 2)}
          </pre>
        </details>
      </div>
    </section>
  );
}

