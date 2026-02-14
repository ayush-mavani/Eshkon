/**
 * Studio Sidebar Component
 * Section editing interface
 */

'use client';

import React from 'react';
import type { Page, Section } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Plus, Trash2, GripVertical } from 'lucide-react';

interface StudioSidebarProps {
  page: Page;
  selectedSectionId: string | null;
  onSelectSection: (id: string | null) => void;
  onUpdateTitle: (title: string) => void;
  onUpdateSectionProps: (sectionId: string, props: Record<string, unknown>) => void;
  onAddSection: (section: Section) => void;
  onRemoveSection: (id: string) => void;
  onReorderSections: (order: string[]) => void;
}

export function StudioSidebar({
  page,
  selectedSectionId,
  onSelectSection,
  onUpdateTitle,
  onUpdateSectionProps,
  onAddSection,
  onRemoveSection,
  onReorderSections,
}: StudioSidebarProps) {
  const selectedSection = page.sections.find((s) => s.id === selectedSectionId);

  const handleAddSection = (type: Section['type']) => {
    const newSection: Section = {
      id: `section-${Date.now()}`,
      type,
      props: getDefaultProps(type),
    };
    onAddSection(newSection);
    onSelectSection(newSection.id);
  };

  return (
    <div className="w-80 border-r bg-muted/50 flex flex-col">
      <div className="p-4 border-b">
        <Label htmlFor="page-title">Page Title</Label>
        <Input
          id="page-title"
          value={page.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          className="mt-1"
        />
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold mb-2">Sections</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAddSection('hero')}
            >
              <Plus className="h-4 w-4 mr-1" />
              Hero
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAddSection('featureGrid')}
            >
              <Plus className="h-4 w-4 mr-1" />
              Features
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAddSection('testimonial')}
            >
              <Plus className="h-4 w-4 mr-1" />
              Testimonial
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAddSection('cta')}
            >
              <Plus className="h-4 w-4 mr-1" />
              CTA
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {page.sections.map((section, index) => (
            <div
              key={section.id}
              className={cn(
                "p-3 border rounded-lg cursor-pointer transition-colors",
                selectedSectionId === section.id
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50"
              )}
              onClick={() => onSelectSection(section.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSection(section.id);
                }
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium capitalize">{section.type}</span>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSection(section.id);
                  }}
                  aria-label={`Remove ${section.type} section`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedSection && (
        <div className="p-4 border-t bg-background">
          <h3 className="text-sm font-semibold mb-3">Edit Section</h3>
          <SectionEditor
            section={selectedSection}
            onUpdate={(props) => onUpdateSectionProps(selectedSection.id, props)}
          />
        </div>
      )}
    </div>
  );
}

function SectionEditor({
  section,
  onUpdate,
}: {
  section: Section;
  onUpdate: (props: Record<string, unknown>) => void;
}) {
  const props = section.props;

  switch (section.type) {
    case 'hero':
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="hero-title">Title</Label>
            <Input
              id="hero-title"
              value={(props.title as string) || ''}
              onChange={(e) => onUpdate({ ...props, title: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="hero-subtitle">Subtitle</Label>
            <Input
              id="hero-subtitle"
              value={(props.subtitle as string) || ''}
              onChange={(e) => onUpdate({ ...props, subtitle: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="hero-cta-label">CTA Label</Label>
            <Input
              id="hero-cta-label"
              value={(props.ctaLabel as string) || ''}
              onChange={(e) => onUpdate({ ...props, ctaLabel: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="hero-cta-url">CTA URL</Label>
            <Input
              id="hero-cta-url"
              value={(props.ctaUrl as string) || ''}
              onChange={(e) => onUpdate({ ...props, ctaUrl: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>
      );

    case 'cta':
      return (
        <div className="space-y-3">
          <div>
            <Label htmlFor="cta-title">Title</Label>
            <Input
              id="cta-title"
              value={(props.title as string) || ''}
              onChange={(e) => onUpdate({ ...props, title: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="cta-label">Button Label</Label>
            <Input
              id="cta-label"
              value={(props.label as string) || ''}
              onChange={(e) => onUpdate({ ...props, label: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="cta-url">URL</Label>
            <Input
              id="cta-url"
              value={(props.url as string) || ''}
              onChange={(e) => onUpdate({ ...props, url: e.target.value })}
              className="mt-1"
            />
          </div>
        </div>
      );

    default:
      return <p className="text-sm text-muted-foreground">Editing not available for this section type</p>;
  }
}

function getDefaultProps(type: Section['type']): Record<string, unknown> {
  switch (type) {
    case 'hero':
      return { title: 'Hero Title', subtitle: 'Hero subtitle' };
    case 'featureGrid':
      return { features: [{ title: 'Feature', description: 'Feature description' }] };
    case 'testimonial':
      return { quote: 'Testimonial quote', author: 'Author Name' };
    case 'cta':
      return { title: 'Call to Action', label: 'Click Here', url: 'https://example.com' };
  }
}

