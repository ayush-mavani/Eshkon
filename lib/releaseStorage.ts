/**
 * Release Storage Utilities
 * Load published releases
 */

import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import type { Page, Release } from '@/types';

const RELEASES_DIR = path.join(process.cwd(), 'releases');

/**
 * Get the latest published release for a slug
 */
export async function getLatestRelease(slug: string): Promise<Release | null> {
  const slugDir = path.join(RELEASES_DIR, slug);
  
  if (!existsSync(slugDir)) {
    return null;
  }

  try {
    const latestPath = path.join(slugDir, '.latest');
    if (!existsSync(latestPath)) {
      return null;
    }

    const latestVersion = (await readFile(latestPath, 'utf-8')).trim();
    const releasePath = path.join(slugDir, `${latestVersion}.json`);
    
    if (!existsSync(releasePath)) {
      return null;
    }

    const content = await readFile(releasePath, 'utf-8');
    return JSON.parse(content) as Release;
  } catch {
    return null;
  }
}

/**
 * Get a specific version of a release
 */
export async function getRelease(slug: string, version: string): Promise<Release | null> {
  const slugDir = path.join(RELEASES_DIR, slug);
  const releasePath = path.join(slugDir, `${version}.json`);
  
  if (!existsSync(releasePath)) {
    return null;
  }

  try {
    const content = await readFile(releasePath, 'utf-8');
    return JSON.parse(content) as Release;
  } catch {
    return null;
  }
}

/**
 * Get the page from the latest release
 */
export async function getPublishedPage(slug: string): Promise<Page | null> {
  const release = await getLatestRelease(slug);
  return release?.page || null;
}

