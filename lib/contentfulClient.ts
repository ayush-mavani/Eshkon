/**
 * Contentful client adapter
 * Isolates Contentful logic from UI components
 */

import { createClient } from 'contentful';
import type { Page, Section } from '@/types';
import { PageSchema } from '@/lib/schemas';

const SPACE_ID = process.env.CONTENTFUL_SPACE_ID || '';
const ACCESS_TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN || '';
const PREVIEW_TOKEN = process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN || '';
const ENVIRONMENT = process.env.CONTENTFUL_ENVIRONMENT || 'master';
const CONTENT_TYPE = process.env.CONTENTFUL_CONTENT_TYPE || 'page';

// Validate required environment variables
function validateConfig(usePreview: boolean = false) {
  if (!SPACE_ID) {
    throw new Error('CONTENTFUL_SPACE_ID is required. Please set it in your .env file.');
  }
  const token = usePreview ? PREVIEW_TOKEN : ACCESS_TOKEN;
  if (!token) {
    const tokenName = usePreview ? 'CONTENTFUL_PREVIEW_ACCESS_TOKEN' : 'CONTENTFUL_ACCESS_TOKEN';
    throw new Error(`${tokenName} is required. Please set it in your .env file.`);
  }
}

interface ContentfulPageEntry {
  sys: {
    id: string;
    publishedAt?: string;
  };
  fields: {
    slug: string;
    title: string;
    sections: ContentfulSectionEntry[] | Section[] | string; // Can be linked entries, JSON array, or JSON string
  };
}

interface ContentfulSectionEntry {
  sys?: {
    id: string;
  };
  fields?: {
    type: string;
    props: Record<string, unknown>;
  };
  // Or direct section object (when stored as JSON)
  id?: string;
  type?: string;
  props?: Record<string, unknown>;
}

class ContentfulAdapter {
  private client: any;
  private previewClient: any;
  private usePreview: boolean;

  constructor(usePreview: boolean = false) {
    this.usePreview = usePreview;
    // Lazy initialization - clients are created when needed
    // This prevents errors during build if env vars are missing
    
    // Validate configuration before creating client
    validateConfig(usePreview);
    
    const token = usePreview ? PREVIEW_TOKEN : ACCESS_TOKEN;
    const config = {
      space: SPACE_ID,
      environment: ENVIRONMENT,
      accessToken: token,
    };

    this.client = createClient(config);
    this.previewClient = usePreview 
      ? createClient({ ...config, host: 'preview.contentful.com' })
      : this.client;
  }

  /**
   * Transform Contentful entry to Page
   */
  private transformEntry(entry: ContentfulPageEntry): Page {
    // Handle sections - can be JSON string, JSON array, or linked entries
    let sections: Section[] = [];
    
    const sectionsField = entry.fields.sections;
    
    if (typeof sectionsField === 'string') {
      // Parse JSON string
      try {
        sections = JSON.parse(sectionsField);
      } catch {
        sections = [];
      }
    } else if (Array.isArray(sectionsField)) {
      // Check if it's linked entries (has sys) or direct section objects
      sections = sectionsField.map((section: any) => {
        // If it's a linked entry (has sys and fields)
        if (section.sys && section.fields) {
          return {
            id: section.sys.id || `section-${Date.now()}-${Math.random()}`,
            type: section.fields.type as Section['type'],
            props: section.fields.props || {},
          };
        }
        // If it's already a section object (from JSON)
        else if (section.id && section.type) {
          return {
            id: section.id,
            type: section.type as Section['type'],
            props: section.props || {},
          };
        }
        // Fallback: create section from object
        else {
          return {
            id: section.id || `section-${Date.now()}-${Math.random()}`,
            type: (section.type || 'hero') as Section['type'],
            props: section.props || section,
          };
        }
      });
    }
    
    return {
      pageId: entry.sys.id,
      slug: entry.fields.slug,
      title: entry.fields.title,
      sections,
    };
  }

  /**
   * Load page by slug
   */
  async loadPage(slug: string, useDraft: boolean = false): Promise<Page | null> {
    try {
      const client = useDraft ? this.previewClient : this.client;
      
      const entries = await client.getEntries({
        content_type: CONTENT_TYPE,
        'fields.slug': slug,
        limit: 1,
        include: 10,
      });

      if (entries.items.length === 0) {
        return null;
      }

      const entry = entries.items[0] as unknown as ContentfulPageEntry;
      const page = this.transformEntry(entry);

      // Validate with Zod
      const validated = PageSchema.safeParse(page);
      if (!validated.success) {
        throw new Error('Invalid page schema');
      }

      return validated.data;
    } catch (error: any) {
      // Check for unknownContentType error in various formats
      const hasContentTypeError = 
        error?.details?.errors?.some((e: any) => e.name === 'unknownContentType') ||
        error?.message?.includes('unknownContentType') ||
        error?.message?.includes('DOESNOTEXIST') ||
        (error?.details?.errors && Array.isArray(error.details.errors) && 
         error.details.errors.some((e: any) => e.value === 'DOESNOTEXIST'));
      
      if (hasContentTypeError) {
        const contentTypeError = new Error(`Content type "${CONTENT_TYPE}" does not exist in Contentful. Please create it first.`);
        (contentTypeError as any).isContentTypeError = true;
        throw contentTypeError;
      }
      
      throw error;
    }
  }

  /**
   * Load all pages
   */
  async loadAllPages(useDraft: boolean = false): Promise<Page[]> {
    try {
      const client = useDraft ? this.previewClient : this.client;
      
      const entries = await client.getEntries({
        content_type: CONTENT_TYPE,
        limit: 1000,
        include: 10,
      });

      return entries.items.map((item: unknown) => 
        this.transformEntry(item as ContentfulPageEntry)
      );
    } catch {
      return [];
    }
  }

  /**
   * Check if page exists
   */
  async pageExists(slug: string): Promise<boolean> {
    const page = await this.loadPage(slug);
    return page !== null;
  }
}

// Lazy initialization function to avoid errors if env vars aren't set yet
function getContentfulClient(usePreview: boolean = false): ContentfulAdapter {
  try {
    return new ContentfulAdapter(usePreview);
  } catch (error) {
    if (error instanceof Error && error.message.includes('required')) {
      throw error;
    }
    throw error;
  }
}

// Export singleton instances (lazy initialization)
let _contentfulClient: ContentfulAdapter | null = null;
let _contentfulPreviewClient: ContentfulAdapter | null = null;

export const contentfulClient = {
  loadPage: async (slug: string, useDraft: boolean = false) => {
    if (!_contentfulClient) {
      _contentfulClient = getContentfulClient(false);
    }
    return _contentfulClient.loadPage(slug, useDraft);
  },
  loadAllPages: async (useDraft: boolean = false) => {
    if (!_contentfulClient) {
      _contentfulClient = getContentfulClient(false);
    }
    return _contentfulClient.loadAllPages(useDraft);
  },
  pageExists: async (slug: string) => {
    if (!_contentfulClient) {
      _contentfulClient = getContentfulClient(false);
    }
    return _contentfulClient.pageExists(slug);
  },
};

export const contentfulPreviewClient = {
  loadPage: async (slug: string, useDraft: boolean = false) => {
    if (!_contentfulPreviewClient) {
      _contentfulPreviewClient = getContentfulClient(true);
    }
    return _contentfulPreviewClient.loadPage(slug, useDraft);
  },
  loadAllPages: async (useDraft: boolean = false) => {
    if (!_contentfulPreviewClient) {
      _contentfulPreviewClient = getContentfulClient(true);
    }
    return _contentfulPreviewClient.loadAllPages(useDraft);
  },
  pageExists: async (slug: string) => {
    if (!_contentfulPreviewClient) {
      _contentfulPreviewClient = getContentfulClient(true);
    }
    return _contentfulPreviewClient.pageExists(slug);
  },
};

// Export factory for custom instances
export function createContentfulClient(usePreview: boolean = false): ContentfulAdapter {
  return getContentfulClient(usePreview);
}
