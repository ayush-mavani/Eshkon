/**
 * Testimonial Section Component
 * WCAG 2.2 AAA compliant
 */

'use client';

import React from 'react';
import { SectionComponentProps } from '@/lib/sectionRegistry';
import { TestimonialProps } from '@/types';

export function TestimonialSection({ section, isPreview = false }: SectionComponentProps) {
  const props = section.props as unknown as TestimonialProps;
  const quote = props?.quote || 'Testimonial quote';
  const author = props?.author || 'Author Name';

  return (
    <section
      className="py-16 px-4 bg-muted"
      aria-label="Testimonial"
    >
      <div className="max-w-3xl mx-auto">
        <blockquote className="text-2xl font-medium mb-6">
          <p>
            &ldquo;{quote}&rdquo;
          </p>
        </blockquote>
        <footer className="flex items-center gap-4">
          {props?.avatar && (
            <img
              src={props.avatar}
              alt={`${author} avatar`}
              className="w-16 h-16 rounded-full"
            />
          )}
          <div>
            <cite className="font-semibold not-italic block">
              {author}
            </cite>
            {props?.role && (
              <span className="text-sm text-muted-foreground">
                {props.role}
              </span>
            )}
          </div>
        </footer>
      </div>
    </section>
  );
}

