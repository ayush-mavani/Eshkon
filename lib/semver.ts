/**
 * SemVer diff logic for publish flow
 * 
 * Rules:
 * - Patch: text/prop change
 * - Minor: add section / optional prop
 * - Major: remove section / change type / break required prop
 */

import { compare, diff } from 'semver';
import type { Page, Section, PublishDiff } from '@/types';
import { PageSchema, SectionSchema } from '@/lib/schemas';

interface DiffResult {
  type: 'patch' | 'minor' | 'major';
  changes: string[];
}

/**
 * Compare two pages and determine SemVer change
 */
export function calculateSemVerDiff(oldPage: Page | null, newPage: Page): DiffResult {
  const changes: string[] = [];
  let maxSeverity: 'patch' | 'minor' | 'major' = 'patch';

  // No previous version - this is the first publish
  if (!oldPage) {
    return {
      type: 'minor',
      changes: ['Initial release'],
    };
  }

  // Major: Page structure changed (slug, pageId)
  if (oldPage.pageId !== newPage.pageId || oldPage.slug !== newPage.slug) {
    return {
      type: 'major',
      changes: ['Page identifier changed'],
    };
  }

  const oldSections = new Map(oldPage.sections.map(s => [s.id, s]));
  const newSections = new Map(newPage.sections.map(s => [s.id, s]));

  // Check for removed sections (Major)
  for (const [id, section] of oldSections) {
    if (!newSections.has(id)) {
      changes.push(`Removed section: ${section.type} (${id})`);
      maxSeverity = 'major';
    }
  }

  // Check for added sections (Minor)
  for (const [id, section] of newSections) {
    if (!oldSections.has(id)) {
      changes.push(`Added section: ${section.type} (${id})`);
      if (maxSeverity === 'patch') {
        maxSeverity = 'minor';
      }
    }
  }

  // Check for modified sections
  for (const [id, newSection] of newSections) {
    const oldSection = oldSections.get(id);
    if (!oldSection) continue;

    // Major: Section type changed
    if (oldSection.type !== newSection.type) {
      changes.push(`Section type changed: ${oldSection.type} → ${newSection.type} (${id})`);
      maxSeverity = 'major';
      continue;
    }

    // Check prop changes
    const propDiff = compareSectionProps(oldSection, newSection);
    if (propDiff.severity === 'major') {
      maxSeverity = 'major';
      changes.push(...propDiff.changes.map(c => `Section ${id}: ${c}`));
    } else if (propDiff.severity === 'minor' && maxSeverity === 'patch') {
      maxSeverity = 'minor';
      changes.push(...propDiff.changes.map(c => `Section ${id}: ${c}`));
    } else if (propDiff.severity === 'patch') {
      changes.push(...propDiff.changes.map(c => `Section ${id}: ${c}`));
    }
  }

  // If no changes detected, return patch (metadata change)
  if (changes.length === 0) {
    changes.push('No structural changes detected');
  }

  return {
    type: maxSeverity,
    changes,
  };
}

interface PropDiff {
  severity: 'patch' | 'minor' | 'major';
  changes: string[];
}

/**
 * Compare props between two sections of the same type
 */
function compareSectionProps(oldSection: Section, newSection: Section): PropDiff {
  const changes: string[] = [];
  let severity: 'patch' | 'minor' | 'major' = 'patch';

  const oldProps = oldSection.props;
  const newProps = newSection.props;

  // Validate both sections to determine required vs optional props
  const oldValidation = SectionSchema.safeParse(oldSection);
  const newValidation = SectionSchema.safeParse(newSection);

  // Get required props based on section type
  const requiredProps = getRequiredProps(oldSection.type);

  // Check for removed required props (Major)
  for (const prop of requiredProps) {
    if (oldProps[prop] !== undefined && newProps[prop] === undefined) {
      changes.push(`Removed required prop: ${prop}`);
      severity = 'major';
    }
  }

  // Check for added optional props (Minor)
  const optionalProps = getOptionalProps(oldSection.type);
  for (const prop of optionalProps) {
    if (oldProps[prop] === undefined && newProps[prop] !== undefined) {
      changes.push(`Added optional prop: ${prop}`);
      if (severity === 'patch') {
        severity = 'minor';
      }
    }
  }

  // Check for changed prop values (Patch)
  for (const key of Object.keys({ ...oldProps, ...newProps })) {
    if (oldProps[key] !== newProps[key]) {
      if (requiredProps.includes(key)) {
        changes.push(`Changed required prop: ${key}`);
        // Changing required prop is major if it breaks validation
        if (!newValidation.success) {
          severity = 'major';
        }
      } else {
        changes.push(`Changed prop: ${key}`);
      }
    }
  }

  return { severity, changes };
}

/**
 * Get required props for a section type
 */
function getRequiredProps(type: Section['type']): string[] {
  switch (type) {
    case 'hero':
      return ['title'];
    case 'featureGrid':
      return ['features'];
    case 'testimonial':
      return ['quote', 'author'];
    case 'cta':
      return ['title', 'label', 'url'];
    default:
      return [];
  }
}

/**
 * Get optional props for a section type
 */
function getOptionalProps(type: Section['type']): string[] {
  switch (type) {
    case 'hero':
      return ['subtitle', 'ctaLabel', 'ctaUrl', 'backgroundImage'];
    case 'featureGrid':
      return ['title', 'columns'];
    case 'testimonial':
      return ['role', 'avatar'];
    case 'cta':
      return ['description', 'variant'];
    default:
      return [];
  }
}

/**
 * Calculate next version based on current version and diff
 */
export function calculateNextVersion(currentVersion: string | null, diff: DiffResult): string {
  if (!currentVersion) {
    return '1.0.0';
  }

  const [major, minor, patch] = currentVersion.split('.').map(Number);

  switch (diff.type) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
  }
}

/**
 * Check if two pages are identical (for idempotent publish)
 */
export function arePagesIdentical(page1: Page, page2: Page): boolean {
  if (page1.pageId !== page2.pageId || page1.slug !== page2.slug || page1.title !== page2.title) {
    return false;
  }

  if (page1.sections.length !== page2.sections.length) {
    return false;
  }

  return page1.sections.every((section1, index) => {
    const section2 = page2.sections[index];
    return (
      section1.id === section2.id &&
      section1.type === section2.type &&
      JSON.stringify(section1.props) === JSON.stringify(section2.props)
    );
  });
}

