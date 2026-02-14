/**
 * Drafts API Route
 * POST: Save a draft (editor only)
 * GET: List all drafts (publisher only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { saveDraft, listDrafts } from '@/lib/draftStorage';
import { PageSchema } from '@/lib/schemas';

export async function POST(request: NextRequest) {
  try {
    // Only editors can save drafts
    const user = await requireRole('editor');

    const body = await request.json();
    const { page } = body;

    if (!page) {
      return NextResponse.json(
        { error: 'Page data is required' },
        { status: 400 }
      );
    }

    // Validate page schema
    const validation = PageSchema.safeParse(page);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid page schema', details: validation.error },
        { status: 400 }
      );
    }

    const validatedPage = validation.data;

    // Save draft
    const metadata = await saveDraft(validatedPage, user.id);

    return NextResponse.json({
      message: 'Draft saved successfully',
      metadata,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Editor role required.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to save draft', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Only publishers can list all drafts
    const user = await requireRole('publisher');

    const drafts = await listDrafts();

    return NextResponse.json({ drafts });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Publisher role required.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list drafts' },
      { status: 500 }
    );
  }
}

