'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Heart, 
  Store, 
  Mail, 
  MapPin, 
  Phone, 
  Globe,
  Upload,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';

// Import theme components
import TellMyStoryTheme from '@/components/profile/themes/TellMyStoryTheme';
import ShowMyCauseTheme from '@/components/profile/themes/ShowMyCauseTheme';
import OpenForWorkTheme from '@/components/profile/themes/OpenForWorkTheme';
import ShowcaseGalleryTheme from '@/components/profile/themes/ShowcaseGalleryTheme';
import BrandAmbassadorTheme from '@/components/profile/themes/BrandAmbassadorTheme';

export default function ProfileEditMode({ data, onUpdate }) {
  const [editingField, setEditingField] = useState(null);
  
  const countryFlags = {
    US: '🇺🇸', GB: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺',
    KR: '🇰🇷', JP: '🇯🇵', DE: '🇩🇪', FR: '🇫🇷',
  };

  const handleImageUpload = (file, callback) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      callback(reader.result);
      toast.success('Image uploaded!');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section - Editable */}
      <div className="relative w-full h-[400px]">
        {data.heroMedia?.type === 'image' && data.heroMedia.url ? (
          <img src={data.heroMedia.url} alt="Hero" className="w-full h-full object-cover" />
        ) : (
          <div 
            className="w-full h-full bg-gradient-to-br" 
            style={{
              backgroundImage: `linear-gradient(135deg, ${data.accentColor}40 0%, ${data.accentColor}10 100%)`
            }} 
          />
        )}

        {/* Edit Overlay - Using label for click handling */}
        <label className="absolute inset-0 bg-black/0 hover:bg-black/60 transition-colors flex items-center justify-center group cursor-pointer">
          <div className="text-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-white text-black px-6 py-3 rounded-lg font-semibold flex items-center gap-2 mx-auto w-fit mb-2">
              <Upload className="w-5 h-5" />
              Change Hero Image
            </div>
            <p className="text-white text-sm">Click to upload or paste URL below</p>
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                handleImageUpload(file, (url) => {
                  onUpdate({ heroMedia: { ...data.heroMedia, type: 'image', url } });
                });
              }
            }}
          />
        </label>

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl">{countryFlags[data.country]}</span>
              
              {/* Editable Name */}
              {editingField === 'displayName' ? (
                <Input
                  value={data.displayName}
                  onChange={(e) => onUpdate({ displayName: e.target.value })}
                  onBlur={() => setEditingField(null)}
                  className="text-4xl md:text-5xl font-bold text-white bg-white/10 border-white/30"
                  autoFocus
                />
              ) : (
                <h1 
                  className="text-4xl md:text-5xl font-bold text-white cursor-pointer hover:text-white/80 transition-colors border-2 border-dashed border-transparent hover:border-white/50 px-2 rounded"
                  onClick={() => setEditingField('displayName')}
                  title="Click to edit"
                >
                  {data.displayName}
                </h1>
              )}
            </div>

            {/* Editable Tagline */}
            {editingField === 'tagline' ? (
              <Input
                value={data.tagline}
                onChange={(e) => onUpdate({ tagline: e.target.value })}
                onBlur={() => setEditingField(null)}
                className="text-xl text-white bg-white/10 border-white/30 mb-4"
                autoFocus
              />
            ) : (
              <p 
                className="text-xl text-white/90 mb-4 cursor-pointer hover:text-white transition-colors border-2 border-dashed border-transparent hover:border-white/50 px-2 py-1 rounded inline-block"
                onClick={() => setEditingField('tagline')}
                title="Click to edit"
              >
                {data.tagline}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <Button style={{ backgroundColor: data.accentColor }}>
                <Store className="w-4 h-4 mr-2" />
                Visit My Aisle
              </Button>
              {data.tipJar?.enabled && (
                <Button variant="outline" className="bg-background/80 backdrop-blur">
                  <Heart className="w-4 h-4 mr-2" />
                  {data.tipJar.title}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Universal Bio Section */}
            <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>About / Bio</h2>
                <Pencil className="w-4 h-4 text-muted-foreground" />
              </div>
              
              <Textarea
                value={data.bio || ''}
                onChange={(e) => onUpdate({ bio: e.target.value })}
                className="min-h-[150px]"
                placeholder="Tell your story... Click here to start writing."
              />
              <p className="text-xs text-muted-foreground mt-2">
                {(data.bio || '').length} characters
              </p>
            </div>

            {/* Theme-Specific Sections */}
            {data.theme === 'tell-my-story' && (
              <TellMyStoryTheme data={data} onUpdate={onUpdate} accentColor={data.accentColor} />
            )}

            {data.theme === 'show-my-cause' && (
              <ShowMyCauseTheme data={data} onUpdate={onUpdate} accentColor={data.accentColor} />
            )}

            {data.theme === 'open-for-work' && (
              <OpenForWorkTheme data={data} onUpdate={onUpdate} accentColor={data.accentColor} />
            )}

            {data.theme === 'showcase-gallery' && (
              <ShowcaseGalleryTheme data={data} onUpdate={onUpdate} accentColor={data.accentColor} />
            )}

            {data.theme === 'brand-ambassador' && (
              <BrandAmbassadorTheme data={data} onUpdate={onUpdate} accentColor={data.accentColor} />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Editable Contact */}
            <Card className="border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Contact</h3>
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      value={data.location}
                      onChange={(e) => onUpdate({ location: e.target.value })}
                      placeholder="City, Country"
                      className="text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      type="email"
                      value={data.email}
                      onChange={(e) => onUpdate({ email: e.target.value })}
                      placeholder="your@email.com"
                      className="text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      value={data.phone || ''}
                      onChange={(e) => onUpdate({ phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <Input
                      value={data.website || ''}
                      onChange={(e) => onUpdate({ website: e.target.value })}
                      placeholder="https://yoursite.com"
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Tip Jar Settings */}
            {data.tipJar?.enabled && (
              <Card className="border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <Heart className="w-4 h-4" style={{ color: data.accentColor }} />
                      Tip Jar
                    </h3>
                    <Pencil className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="space-y-3">
                    <Input
                      value={data.tipJar.title}
                      onChange={(e) => onUpdate({
                        tipJar: { ...data.tipJar, title: e.target.value }
                      })}
                      placeholder="Tip Jar Title"
                      className="text-sm"
                    />
                    <Textarea
                      value={data.tipJar.description}
                      onChange={(e) => onUpdate({
                        tipJar: { ...data.tipJar, description: e.target.value }
                      })}
                      placeholder="Short description..."
                      rows={2}
                      className="text-sm"
                    />
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Helper Text */}
      <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg">
        <p className="text-sm font-medium">💡 Click any text to edit in place</p>
      </div>
    </div>
  );
}
