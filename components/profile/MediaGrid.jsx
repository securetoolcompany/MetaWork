'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Upload, Video, Music, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function MediaGrid({ 
  title, 
  description, 
  galleryKey, 
  data, 
  onUpdate, 
  accentColor,
  allowTypes = ['image', 'video', 'audio'],
  maxItems = null 
}) {
  const currentGallery = data[galleryKey] || [];

  const handleFileUpload = (file, itemId) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const updatedGallery = currentGallery.map(item =>
        item.id === itemId ? { ...item, url: reader.result } : item
      );
      onUpdate({ [galleryKey]: updatedGallery });
      toast.success('Media uploaded!');
    };
    reader.readAsDataURL(file);
  };

  const addMediaSlot = () => {
    if (maxItems && currentGallery.length >= maxItems) {
      toast.error(`Maximum ${maxItems} items allowed`);
      return;
    }
    const newItem = { 
      id: Date.now(), 
      type: allowTypes[0], 
      url: '', 
      caption: '' 
    };
    onUpdate({ [galleryKey]: [...currentGallery, newItem] });
  };

  const removeMediaItem = (itemId) => {
    const updatedGallery = currentGallery.filter(item => item.id !== itemId);
    onUpdate({ [galleryKey]: updatedGallery });
    toast.success('Media removed');
  };

  const updateMediaCaption = (itemId, caption) => {
    const updatedGallery = currentGallery.map(item =>
      item.id === itemId ? { ...item, caption } : item
    );
    onUpdate({ [galleryKey]: updatedGallery });
  };

  return (
    <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>{title}</h2>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        {(!maxItems || currentGallery.length < maxItems) && (
          <Button size="sm" variant="outline" onClick={addMediaSlot}>
            <Plus className="w-4 h-4 mr-2" />
            Add Media
          </Button>
        )}
      </div>

      {currentGallery.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {currentGallery.map((item) => (
            <div key={item.id} className="group relative">
              <div className="aspect-square border-2 border-dashed rounded-lg overflow-hidden bg-muted">
                {item.url ? (
                  <>
                    {item.type === 'image' && (
                      <img src={item.url} alt={item.caption} className="w-full h-full object-cover" />
                    )}
                    {item.type === 'video' && (
                      <video src={item.url} controls className="w-full h-full object-cover" />
                    )}
                    {item.type === 'audio' && (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4">
                        <Music className="w-12 h-12 text-muted-foreground mb-3" />
                        <audio src={item.url} controls className="w-full" />
                      </div>
                    )}
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-muted-foreground/10 transition-colors">
                    {item.type === 'image' && <ImageIcon className="w-10 h-10 text-muted-foreground mb-2" />}
                    {item.type === 'video' && <Video className="w-10 h-10 text-muted-foreground mb-2" />}
                    {item.type === 'audio' && <Music className="w-10 h-10 text-muted-foreground mb-2" />}
                    <p className="text-xs text-muted-foreground">Click to upload</p>
                    <input
                      type="file"
                      accept={
                        item.type === 'image' ? 'image/*' :
                        item.type === 'video' ? 'video/*' :
                        'audio/*'
                      }
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) handleFileUpload(file, item.id);
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Caption Input */}
              <Input
                value={item.caption || ''}
                onChange={(e) => updateMediaCaption(item.id, e.target.value)}
                placeholder="Add caption..."
                className="mt-2 text-sm"
              />

              {/* Delete Button */}
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                onClick={() => removeMediaItem(item.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground mb-2">No media added yet</p>
          <Button size="sm" variant="outline" onClick={addMediaSlot}>
            <Plus className="w-4 h-4 mr-2" />
            Add First Item
          </Button>
        </div>
      )}
    </div>
  );
}
