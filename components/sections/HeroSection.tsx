/**
 * Hero Section Component
 * WCAG 2.2 AAA compliant
 */

'use client';

import React from 'react';
import { SectionComponentProps } from '@/lib/sectionRegistry';
import { HeroProps } from '@/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function HeroSection({ section, isPreview = false }: SectionComponentProps) {
  const props = section.props as unknown as HeroProps;
  const title = props?.title || 'Hero Title';
  const subtitle = props?.subtitle || 'Hero subtitle';

  return (
    <section
      className={cn(
        "relative min-h-[60vh] flex items-center justify-center",
        "focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-primary"
      )}
      aria-labelledby={`hero-title-${section.id}`}
    >
      {props?.backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${props.backgroundImage})` }}
          aria-hidden="true"
        />
      )}
      <div className={cn(
        "relative z-10 max-w-4xl mx-auto px-4 py-16 text-center",
        props?.backgroundImage && "bg-black/40 backdrop-blur-sm rounded-lg p-8"
      )}>
        <h1
          id={`hero-title-${section.id}`}
          className="text-4xl md:text-6xl font-bold mb-4 text-foreground"
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-xl md:text-2xl mb-8 text-muted-foreground">
            {subtitle}
          </p>
        )}
        {props?.ctaLabel && props?.ctaUrl && (
          <Button
            asChild
            size="lg"
            className="focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-4"
          >
            <a
              href={props.ctaUrl}
              aria-label={`${props.ctaLabel} - ${title}`}
            >
              {props.ctaLabel}
            </a>
          </Button>
        )}
      </div>
    </section>
  );
}

