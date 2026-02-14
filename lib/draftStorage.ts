/**
 * Draft Storage Utilities
 * Server-side draft management
 */

import { writeFile, readFile, mkdir, readdir, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import type { Page } from '@/types';

const DRAFTS_DIR = path.join(process.cwd(), 'drafts');

export interface DraftMetadata {
  slug: string;
  pageId: string;
  title: string;
  savedBy: string;
  savedAt: string;
  lastModified: string;
}

export interface Draft {
  metadata: DraftMetadata;
  page: Page;
}

/**
 * Ensure drafts directory exists
 */
async function ensureDraftsDir(): Promise<void> {
  if (!existsSync(DRAFTS_DIR)) {
    await mkdir(DRAFTS_DIR, { recursive: true });
  }
}

/**
 * Save a draft
 */
export async function saveDraft(page: Page, userId: string): Promise<DraftMetadata> {
  await ensureDraftsDir();

  const draftPath = path.join(DRAFTS_DIR, `${page.slug}.json`);
  const now = new Date().toISOString();

  // Check if draft exists to preserve original savedAt
  let savedAt = now;
  if (existsSync(draftPath)) {
    try {
      const existing = JSON.parse(await readFile(draftPath, 'utf-8')) as Draft;
      savedAt = existing.metadata.savedAt;
    } catch {
      // If we can't read existing, use current time
    }
  }

  const metadata: DraftMetadata = {
    slug: page.slug,
    pageId: page.pageId,
    title: page.title,
    savedBy: userId,
    savedAt,
    lastModified: now,
  };

  const draft: Draft = {
    metadata,
    page,
  };

  await writeFile(draftPath, JSON.stringify(draft, null, 2), 'utf-8');

  return metadata;
}

/**
 * Load a draft by slug
 */
export async function loadDraft(slug: string): Promise<Draft | null> {
  await ensureDraftsDir();

  const draftPath = path.join(DRAFTS_DIR, `${slug}.json`);

  if (!existsSync(draftPath)) {
    return null;
  }

  try {
    const content = await readFile(draftPath, 'utf-8');
    return JSON.parse(content) as Draft;
  } catch {
    return null;
  }
}

/**
 * List all drafts
 */
export async function listDrafts(): Promise<DraftMetadata[]> {
  await ensureDraftsDir();

  try {
    const files = await readdir(DRAFTS_DIR);
    const drafts: DraftMetadata[] = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const content = await readFile(path.join(DRAFTS_DIR, file), 'utf-8');
          const draft = JSON.parse(content) as Draft;
          drafts.push(draft.metadata);
        } catch {
          // Skip invalid files
        }
      }
    }

    // Sort by last modified (newest first)
    drafts.sort((a, b) => 
      new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
    );

    return drafts;
  } catch {
    return [];
  }
}

/**
 * Delete a draft
 */
export async function deleteDraft(slug: string): Promise<boolean> {
  await ensureDraftsDir();

  const draftPath = path.join(DRAFTS_DIR, `${slug}.json`);

  if (!existsSync(draftPath)) {
    return false;
  }

  try {
    await unlink(draftPath);
    return true;
  } catch {
    return false;
  }
}

