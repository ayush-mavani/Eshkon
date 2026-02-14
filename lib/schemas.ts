/**
 * Zod schemas for runtime validation
 */

import { z } from 'zod';

export const HeroPropsSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaUrl: z.string().url().optional().or(z.literal('')),
  backgroundImage: z.string().url().optional(),
});

export const FeatureGridPropsSchema = z.object({
  title: z.string().optional(),
  features: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      icon: z.string().optional(),
    })
  ).min(1, 'At least one feature is required'),
  columns: z.enum(['2', '3', '4']).optional().transform(val => val ? Number(val) as 2 | 3 | 4 : undefined),
});

export const TestimonialPropsSchema = z.object({
  quote: z.string().min(1, 'Quote is required'),
  author: z.string().min(1, 'Author is required'),
  role: z.string().optional(),
  avatar: z.string().url().optional(),
});

export const CTAPropsSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  label: z.string().min(1, 'Label is required'),
  url: z.string().url('Must be a valid URL'),
  variant: z.enum(['primary', 'secondary']).optional(),
});

export const SectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['hero', 'featureGrid', 'testimonial', 'cta']),
  props: z.record(z.unknown()),
}).refine(
  (data) => {
    switch (data.type) {
      case 'hero':
        return HeroPropsSchema.safeParse(data.props).success;
      case 'featureGrid':
        return FeatureGridPropsSchema.safeParse(data.props).success;
      case 'testimonial':
        return TestimonialPropsSchema.safeParse(data.props).success;
      case 'cta':
        return CTAPropsSchema.safeParse(data.props).success;
      default:
        return false;
    }
  },
  { message: 'Section props do not match the section type schema' }
);

export const PageSchema = z.object({
  pageId: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  title: z.string().min(1),
  sections: z.array(SectionSchema).default([]),
});

export type ValidatedPage = z.infer<typeof PageSchema>;
export type ValidatedSection = z.infer<typeof SectionSchema>;

