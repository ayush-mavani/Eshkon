/**
 * API route to load pages from Contentful
 * Used by client components that can't access Contentful directly
 */

import { NextRequest, NextResponse } from 'next/server';
import { contentfulClient } from '@/lib/contentfulClient';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const useDraft = searchParams.get('draft') === 'true';

    const page = await contentfulClient.loadPage(slug, useDraft);

    if (!page) {
      return NextResponse.json(
        { error: 'Page not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ page });
  } catch (error) {
    if (error instanceof Error) {
      // Check if it's a configuration error
      if (error.message.includes('required')) {
        return NextResponse.json(
          { error: 'Contentful configuration error', message: error.message },
          { status: 500 }
        );
      }
      
      // Check if content type doesn't exist (from our custom error or Contentful error)
      if ((error as any).isContentTypeError || 
          error.message.includes('unknownContentType') || 
          error.message.includes('DOESNOTEXIST') ||
          error.message.includes('does not exist in Contentful')) {
        return NextResponse.json(
          { 
            error: 'Content type not found',
            message: `The "${process.env.CONTENTFUL_CONTENT_TYPE || 'page'}" content type does not exist in your Contentful space. Please create it first.`,
            details: `You need to create a content type named "${process.env.CONTENTFUL_CONTENT_TYPE || 'page'}" with fields: slug, title, and sections`,
            help: 'See CONTENTFUL_CONTENT_MODEL.md for step-by-step instructions'
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to load page', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

