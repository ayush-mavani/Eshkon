/**
 * Draft API Route (by slug)
 * GET: Load a specific draft (publisher only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { loadDraft } from '@/lib/draftStorage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Only publishers can load drafts
    const user = await requireRole('publisher');

    const { slug } = await params;
    const draft = await loadDraft(slug);

    if (!draft) {
      return NextResponse.json(
        { error: 'Draft not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ draft });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Publisher role required.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to load draft' },
      { status: 500 }
    );
  }
}

