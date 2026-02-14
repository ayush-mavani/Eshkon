# Page Studio

A WYSIWYG-lite page editor that allows authorized users to load, edit, preview, and publish landing pages with immutable, versioned releases.

## Architecture Overview

### Core Components

1. **Schema-Driven Renderer** (`lib/schemas.ts`, `lib/sectionRegistry.tsx`)
   - Zod-based validation for runtime type safety
   - Centralized section registry with TypeScript enforcement
   - Fallback handling for unknown/invalid sections

2. **Contentful Integration** (`lib/contentfulClient.ts`)
   - Isolated adapter pattern separating Contentful logic from UI
   - Support for draft vs published content
   - Environment-aware client configuration

3. **Redux State Management** (`lib/store/`)
   - **draftPage slice**: Manages current page state, sections, and edits
   - **ui slice**: Controls editor UI state (preview mode, sidebar, selection)
   - **publish slice**: Handles publish flow state and errors
   - LocalStorage persistence for draft safety

4. **RBAC System** (`lib/rbac.ts`, `middleware.ts`)
   - Server-side role enforcement via Next.js middleware
   - Three roles: `viewer`, `editor`, `publisher`
   - Route-level and API-level protection

5. **Publish Flow** (`app/api/publish/route.ts`, `lib/semver.ts`)
   - Deterministic SemVer calculation based on diff analysis
   - Immutable snapshots stored in `releases/<slug>/<version>.json`
   - Idempotent publishing (same draft = no new version)

### Redux Slice Responsibilities

#### `draftPageSlice`
- `currentPage`: The active page being edited
- `isLoading`: Loading state for async operations
- `error`: Error messages
- Actions: `loadPage`, `updatePageTitle`, `addSection`, `removeSection`, `reorderSections`, `updateSectionProps`

#### `uiSlice`
- `selectedSectionId`: Currently selected section in editor
- `isPreviewMode`: Toggle between edit and preview views
- `sidebarOpen`: Sidebar visibility state
- `showPublishDialog`: Publish dialog visibility

#### `publishSlice`
- `isPublishing`: Publish operation in progress
- `publishError`: Error messages from publish attempts
- `lastRelease`: Last published release metadata
- `publishDiff`: Calculated SemVer diff for current draft

### Contentful Model + Adapter

#### Contentful Content Model

The adapter expects a Contentful content type `page` with:
- `slug` (Short text, required)
- `title` (Short text, required)
- `sections` (JSON field or linked entries)

Each section should have:
- `type`: One of `hero`, `featureGrid`, `testimonial`, `cta`
- `props`: JSON object with section-specific properties

#### Adapter Pattern

The `ContentfulAdapter` class:
- Transforms Contentful entries to internal `Page` type
- Validates data with Zod schemas
- Supports preview mode via separate preview client
- Isolates all Contentful-specific logic from components

**Usage:**
```typescript
import { contentfulClient } from '@/lib/contentfulClient';

const page = await contentfulClient.loadPage('my-slug', useDraft);
```

### Publish + SemVer Logic

#### SemVer Rules

- **Patch** (`1.0.0` → `1.0.1`): Text/prop value changes
- **Minor** (`1.0.0` → `1.1.0`): Added section or optional prop
- **Major** (`1.0.0` → `2.0.0`): Removed section, changed section type, or broke required prop

#### Diff Calculation

The `calculateSemVerDiff` function:
1. Compares old and new page structures
2. Detects section additions/removals
3. Analyzes prop changes (required vs optional)
4. Returns diff type and change descriptions

#### Immutable Snapshots

Published pages are saved as:
```
releases/
  <slug>/
    <version>.json  # Full page snapshot
    .latest         # Pointer to latest version
```

Each release includes:
- Page data (immutable)
- Version number
- Publish timestamp
- Publisher ID
- Changelog summary

### Accessibility Evidence

#### WCAG 2.2 AAA Compliance

1. **Keyboard Navigation**
   - All interactive elements are keyboard accessible
   - Tab order follows logical flow
   - Enter/Space activate buttons and links
   - Studio sidebar sections are keyboard navigable

2. **Focus States**
   - Visible focus indicators on all interactive elements
   - `focus-visible` styles with 2px outline and offset
   - High contrast focus rings

3. **Heading Hierarchy**
   - Proper `<h1>`, `<h2>`, `<h3>` structure
   - No skipped heading levels
   - Semantic HTML throughout

4. **Reduced Motion**
   - `prefers-reduced-motion` media query respected
   - Animations disabled when user prefers reduced motion
   - Transitions minimized for accessibility

5. **Form Labels**
   - All inputs have associated `<label>` elements
   - ARIA labels where appropriate
   - Error messages are accessible

6. **Testing**
   - Playwright E2E tests with `@axe-core/playwright`
   - Automated a11y checks in CI
   - A11y reports generated and enforced

#### Accessibility Testing

Run accessibility tests:
```bash
npm run test:a11y
```

Reports are saved to `a11y-report.json` and uploaded as CI artifacts.

### What is Incomplete and Why

1. **Contentful Content Model Setup**
   - The adapter expects a specific Contentful model structure
   - You'll need to create the `page` content type in your Contentful space
   - Section types should be configured as JSON fields or linked entries

2. **Authentication Integration**
   - RBAC currently uses `USER_ROLE` environment variable (mock)
   - In production, integrate with your auth provider (Auth0, NextAuth, etc.)
   - Update `lib/rbac.ts` `getCurrentUser()` to read from session

3. **Section Reordering UI**
   - Drag-and-drop reordering is not fully implemented
   - Currently supports programmatic reordering via Redux
   - Consider adding `react-beautiful-dnd` or similar for better UX

4. **Feature Grid Editor**
   - Only Hero and CTA sections have full editing UI
   - Feature Grid and Testimonial sections need property editors
   - Extend `StudioSidebar` `SectionEditor` component

5. **Error Handling**
   - Some error boundaries could be more specific
   - Network errors from Contentful could be better surfaced
   - Consider retry logic for failed API calls

6. **Release Management UI**
   - No UI for viewing past releases
   - Consider adding `/releases/[slug]` route
   - Version history and rollback functionality

7. **Contentful Preview Mode**
   - Preview mode toggle exists but needs Contentful preview token
   - Ensure `CONTENTFUL_PREVIEW_ACCESS_TOKEN` is set
   - Preview mode should show draft content from Contentful

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Contentful account and space

### Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - The `.env` file is already created - just edit it with your Contentful credentials
   - See [ENV_SETUP.md](./ENV_SETUP.md) for detailed instructions on getting API keys
   - Quick guide: [GETTING_STARTED.md](./GETTING_STARTED.md)

3. **Get Contentful API Keys:**
   - Sign up at [https://app.contentful.com](https://app.contentful.com)
   - Create a space
   - Go to Settings → API keys
   - Copy your Space ID and Access Token
   - See [ENV_SETUP.md](./ENV_SETUP.md) for step-by-step instructions

4. **Set up Contentful content model:**
   - Create a `page` content type with `slug`, `title`, and `sections` fields
   - See [GETTING_STARTED.md](./GETTING_STARTED.md) for details

5. **Run development server:**
   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

### Running Tests

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Accessibility tests
npm run test:a11y

# Type checking
npm run type-check
```

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
.
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── publish/       # Publish endpoint
│   ├── preview/           # Preview routes
│   ├── studio/            # Studio editor routes
│   └── layout.tsx         # Root layout
├── components/             # React components
│   ├── sections/          # Section components
│   └── ui/                # shadcn/ui components
├── lib/                    # Core libraries
│   ├── schemas.ts         # Zod validation schemas
│   ├── sectionRegistry.tsx # Section component registry
│   ├── contentfulClient.ts # Contentful adapter
│   ├── semver.ts          # SemVer diff logic
│   ├── rbac.ts            # Role-based access control
│   └── store/             # Redux store and slices
├── types/                  # TypeScript type definitions
├── tests/                  # Unit tests
├── e2e/                   # Playwright E2E tests
└── releases/              # Published page snapshots (gitignored)
```

## Deployment

### Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Environment Variables

Required:
- `CONTENTFUL_SPACE_ID`
- `CONTENTFUL_ACCESS_TOKEN`
- `CONTENTFUL_PREVIEW_ACCESS_TOKEN` (optional, for preview mode)
- `USER_ROLE` (development only, replace with real auth)

## License

MIT

