/**
 * Publish API Route
 * Protected by RBAC middleware
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { PageSchema } from '@/lib/schemas';
import { calculateSemVerDiff, calculateNextVersion, arePagesIdentical } from '@/lib/semver';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import type { Page, Release } from '@/types';

const RELEASES_DIR = path.join(process.cwd(), 'releases');

async function getLastRelease(slug: string): Promise<Page | null> {
  const slugDir = path.join(RELEASES_DIR, slug);
  if (!existsSync(slugDir)) {
    return null;
  }

  try {
    const files = await readFile(path.join(slugDir, '.latest'), 'utf-8');
    const latestVersion = files.trim();
    const releasePath = path.join(slugDir, `${latestVersion}.json`);
    
    if (existsSync(releasePath)) {
      const content = await readFile(releasePath, 'utf-8');
      const release: Release = JSON.parse(content);
      return release.page;
    }
  } catch {
    // No previous release
  }

  return null;
}

async function saveRelease(release: Release): Promise<void> {
  const slugDir = path.join(RELEASES_DIR, release.slug);
  await mkdir(slugDir, { recursive: true });

  const releasePath = path.join(slugDir, `${release.version}.json`);
  await writeFile(releasePath, JSON.stringify(release, null, 2), 'utf-8');

  // Update .latest pointer
  await writeFile(path.join(slugDir, '.latest'), release.version, 'utf-8');
}

export async function POST(request: NextRequest) {
  try {
    // RBAC check - require publisher role
    const user = await requireRole('publisher');

    let body;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { page, draftSlug } = body;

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
        { 
          error: 'Invalid page schema', 
          details: validation.error.errors,
          message: 'Page validation failed. Please check your page structure.'
        },
        { status: 400 }
      );
    }

    const validatedPage = validation.data;

    // Load last release
    const lastRelease = await getLastRelease(validatedPage.slug);

    // Check for idempotency (same draft = no new version)
    if (lastRelease && arePagesIdentical(lastRelease, validatedPage)) {
      return NextResponse.json({
        message: 'No changes detected. Page is already published.',
        version: null,
      });
    }

    // Calculate SemVer diff
    const diff = calculateSemVerDiff(lastRelease, validatedPage);
    const currentVersion = lastRelease
      ? await getCurrentVersion(validatedPage.slug)
      : null;
    const nextVersion = calculateNextVersion(currentVersion, diff);

    // Create release
    const release: Release = {
      slug: validatedPage.slug,
      version: nextVersion,
      page: validatedPage,
      publishedAt: new Date().toISOString(),
      publishedBy: user.id,
      changelog: diff.changes.join('\n'),
    };

    // Save immutable snapshot
    await saveRelease(release);

    // If published from draft, delete the draft
    if (draftSlug) {
      try {
        const { deleteDraft } = await import('@/lib/draftStorage');
        await deleteDraft(draftSlug);
      } catch {
        // Silently fail if draft deletion fails
      }
    }

    return NextResponse.json({
      message: 'Page published successfully',
      version: nextVersion,
      release,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions. Publisher role required.' },
        { status: 403 }
      );
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      { 
        error: 'Failed to publish page', 
        message: errorMessage,
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

async function getCurrentVersion(slug: string): Promise<string | null> {
  const slugDir = path.join(RELEASES_DIR, slug);
  const latestPath = path.join(slugDir, '.latest');
  
  if (existsSync(latestPath)) {
    try {
      return await readFile(latestPath, 'utf-8').then(v => v.trim());
    } catch {
      return null;
    }
  }
  
  return null;
}

