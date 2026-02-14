/**
 * CTA Section Component
 * WCAG 2.2 AAA compliant
 */

'use client';

import React from 'react';
import { SectionComponentProps } from '@/lib/sectionRegistry';
import { CTAProps } from '@/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CTASection({ section, isPreview = false }: SectionComponentProps) {
  const props = section.props as unknown as CTAProps;
  const variant = props?.variant || 'primary';
  const title = props?.title || 'Call to Action';
  const label = props?.label || 'Click Here';
  const url = props?.url || '#';

  return (
    <section
      className={cn(
        "py-16 px-4",
        variant === 'primary' ? "bg-primary text-primary-foreground" : "bg-secondary"
      )}
      aria-labelledby={`cta-title-${section.id}`}
    >
      <div className="max-w-2xl mx-auto text-center">
        <h2
          id={`cta-title-${section.id}`}
          className="text-3xl font-bold mb-4"
        >
          {title}
        </h2>
        {props?.description && (
          <p className="mb-8 text-lg opacity-90">
            {props.description}
          </p>
        )}
        <Button
          asChild
          size="lg"
          variant={variant === 'primary' ? 'secondary' : 'default'}
          className="focus-visible:ring-4 focus-visible:ring-offset-4"
        >
          <a
            href={url}
            aria-label={`${label} - ${title}`}
          >
            {label}
          </a>
        </Button>
      </div>
    </section>
  );
}

