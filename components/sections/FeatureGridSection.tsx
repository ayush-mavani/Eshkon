/**
 * Feature Grid Section Component
 * WCAG 2.2 AAA compliant
 */

'use client';

import React from 'react';
import { SectionComponentProps } from '@/lib/sectionRegistry';
import { FeatureGridProps } from '@/types';
import { cn } from '@/lib/utils';

export function FeatureGridSection({ section, isPreview = false }: SectionComponentProps) {
  const props = section.props as unknown as FeatureGridProps;
  const columns = props?.columns || 3;
  const features = props?.features || [{ title: 'Feature', description: 'Feature description' }];
  const gridCols = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
  }[columns];

  return (
    <section
      className="py-16 px-4"
      aria-labelledby={props?.title ? `feature-grid-title-${section.id}` : undefined}
    >
      <div className="max-w-7xl mx-auto">
        {props?.title && (
          <h2
            id={`feature-grid-title-${section.id}`}
            className="text-3xl font-bold text-center mb-12"
          >
            {props.title}
          </h2>
        )}
        <div
          className={cn(
            "grid grid-cols-1 gap-8",
            gridCols
          )}
          role="list"
        >
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-lg border bg-card text-card-foreground"
              role="listitem"
            >
              {feature.icon && (
                <div className="text-4xl mb-4" aria-hidden="true">
                  {feature.icon}
                </div>
              )}
              <h3 className="text-xl font-semibold mb-2">{feature.title || 'Feature'}</h3>
              <p className="text-muted-foreground">{feature.description || 'Feature description'}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

