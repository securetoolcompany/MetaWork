'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
import MediaGrid from '@/components/profile/MediaGrid';

export default function ShowcaseGalleryTheme({ data, onUpdate, accentColor }) {
  return (
    <>
      {/* Categories */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Categories</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newCategories = [...(data.categories || []), ''];
              onUpdate({ categories: newCategories });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(data.categories || []).map((cat, idx) => (
            <div key={idx} className="flex items-center gap-2 border rounded px-3 py-1 group">
              <Input
                value={cat}
                onChange={(e) => {
                  const newCategories = [...data.categories];
                  newCategories[idx] = e.target.value;
                  onUpdate({ categories: newCategories });
                }}
                placeholder="Category name"
                className="border-0 p-0 h-auto text-sm w-32 bg-transparent"
              />
              <Button
                size="icon"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100 h-4 w-4 p-0"
                onClick={() => {
                  const newCategories = data.categories.filter((_, i) => i !== idx);
                  onUpdate({ categories: newCategories });
                }}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Artwork */}
      <MediaGrid
        title="Featured Artwork"
        description="Your best pieces - these will be prominently displayed"
        galleryKey="featuredArt"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />

      {/* Full Gallery */}
      <MediaGrid
        title="Full Gallery"
        description="All your artwork organized by categories"
        galleryKey="fullGallery"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />
    </>
  );
}
