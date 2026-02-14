/**
 * Preview route: /preview/[slug]
 * Renders a page from Contentful with schema validation
 */

import { notFound } from 'next/navigation';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PageRenderer } from '@/components/PageRenderer';
import { contentfulClient } from '@/lib/contentfulClient';
import { getPublishedPage } from '@/lib/releaseStorage';
import { PageSchema } from '@/lib/schemas';
import { getCurrentUser } from '@/lib/auth';

interface PreviewPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ draft?: string; version?: string }>;
}

export default async function PreviewPage({ params, searchParams }: PreviewPageProps) {
  const { slug } = await params;
  const { draft, version } = await searchParams;
  const useDraft = draft === 'true';

  try {
    let page = null;

    // If version is specified, load that specific version
    if (version) {
      const { getRelease } = await import('@/lib/releaseStorage');
      const release = await getRelease(slug, version);
      page = release?.page || null;
    }
    // ONLY if draft=true is explicitly requested, check for server-side draft
    else if (useDraft) {
      try {
        const user = await getCurrentUser();
        if (user && (user.role === 'editor' || user.role === 'publisher')) {
          const { loadDraft } = await import('@/lib/draftStorage');
          const draftData = await loadDraft(slug);
          if (draftData) {
            page = draftData.page;
          }
        }
      } catch {
        // Continue to other sources if draft check fails
      }
    }
    
    // Default behavior: ALWAYS try to load published release first
    // This ensures publishers see published design, NOT drafts
    if (!page) {
      page = await getPublishedPage(slug);
    }

    // Only fallback to Contentful if no published release exists
    // Never show drafts in default preview
    if (!page) {
      page = await contentfulClient.loadPage(slug, false);
    }

    if (!page) {
      notFound();
    }

    // Validate with Zod
    const validation = PageSchema.safeParse(page);
    if (!validation.success) {
      throw new Error('Invalid page schema');
    }

    return (
      <ErrorBoundary>
        <PageRenderer page={validation.data} isPreview={true} />
      </ErrorBoundary>
    );
  } catch (error) {
    console.error('Error loading page:', error);
    notFound();
  }
}

export async function generateMetadata({ params }: PreviewPageProps) {
  const { slug } = await params;
  
  // Try to load from published release first
  let page = await getPublishedPage(slug);
  
  // Fallback to Contentful
  if (!page) {
    page = await contentfulClient.loadPage(slug);
  }

  if (!page) {
    return {
      title: 'Page Not Found',
    };
  }

  return {
    title: page.title,
  };
}

