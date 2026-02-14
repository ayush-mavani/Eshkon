/**
 * Core type definitions for Page Studio
 */

export type SectionType = 'hero' | 'featureGrid' | 'testimonial' | 'cta';

export interface Section {
  id: string;
  type: SectionType;
  props: Record<string, unknown>;
}

export interface Page {
  pageId: string;
  slug: string;
  title: string;
  sections: Section[];
}

export interface HeroProps {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  backgroundImage?: string;
}

export interface FeatureGridProps {
  title?: string;
  features: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
  columns?: 2 | 3 | 4;
}

export interface TestimonialProps {
  quote: string;
  author: string;
  role?: string;
  avatar?: string;
}

export interface CTAProps {
  title: string;
  description?: string;
  label: string;
  url: string;
  variant?: 'primary' | 'secondary';
}

export type UserRole = 'viewer' | 'editor' | 'publisher';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface Release {
  slug: string;
  version: string;
  page: Page;
  publishedAt: string;
  publishedBy: string;
  changelog: string;
}

export interface PublishDiff {
  type: 'patch' | 'minor' | 'major';
  changes: string[];
}

