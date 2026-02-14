/**
 * Section Registry
 * Central registry for all section components
 * Removing an entry should break TypeScript
 */

import React from 'react';
import { Section } from '@/types';
import { HeroSection } from '@/components/sections/HeroSection';
import { FeatureGridSection } from '@/components/sections/FeatureGridSection';
import { TestimonialSection } from '@/components/sections/TestimonialSection';
import { CTASection } from '@/components/sections/CTASection';
import { UnsupportedSection } from '@/components/sections/UnsupportedSection';

export interface SectionComponentProps {
  section: Section;
  isPreview?: boolean;
}

export type SectionComponent = React.ComponentType<SectionComponentProps>;

/**
 * Registry mapping section types to components
 * TypeScript will error if a section type is missing
 */
export const sectionRegistry: Record<Section['type'], SectionComponent> = {
  hero: HeroSection,
  featureGrid: FeatureGridSection,
  testimonial: TestimonialSection,
  cta: CTASection,
} as const;

/**
 * Get section component by type
 */
export function getSectionComponent(type: Section['type']): SectionComponent {
  return sectionRegistry[type] || UnsupportedSection;
}

/**
 * Render a section using the registry
 */
export function renderSection(section: Section, isPreview: boolean = false): React.ReactElement {
  const Component = getSectionComponent(section.type);
  return <Component key={section.id} section={section} isPreview={isPreview} />;
}

