'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import MediaGrid from '@/components/profile/MediaGrid';

export default function BrandAmbassadorTheme({ data, onUpdate, accentColor }) {
  return (
    <>
      {/* Stats Dashboard */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Stats Dashboard</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newStats = [...(data.stats || []), { label: '', value: '' }];
              onUpdate({ stats: newStats });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Stat
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(data.stats || []).map((stat, idx) => (
            <div key={idx} className="border rounded p-3 space-y-2 group relative">
              <Input
                value={stat.value}
                onChange={(e) => {
                  const newStats = [...data.stats];
                  newStats[idx].value = e.target.value;
                  onUpdate({ stats: newStats });
                }}
                placeholder="850K"
                className="text-center font-bold"
              />
              <Input
                value={stat.label}
                onChange={(e) => {
                  const newStats = [...data.stats];
                  newStats[idx].label = e.target.value;
                  onUpdate({ stats: newStats });
                }}
                placeholder="Followers"
                className="text-center text-sm"
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 h-6 w-6"
                onClick={() => {
                  const newStats = data.stats.filter((_, i) => i !== idx);
                  onUpdate({ stats: newStats });
                }}
              >
                <Trash2 className="w-3 h-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Achievements</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newAchievements = [...(data.achievements || []), ''];
              onUpdate({ achievements: newAchievements });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Achievement
          </Button>
        </div>
        <div className="space-y-2">
          {(data.achievements || []).map((achievement, idx) => (
            <div key={idx} className="flex items-center gap-2 group">
              <Input
                value={achievement}
                onChange={(e) => {
                  const newAchievements = [...data.achievements];
                  newAchievements[idx] = e.target.value;
                  onUpdate({ achievements: newAchievements });
                }}
                placeholder="World Championship Winner"
                className="flex-1"
              />
              <Button
                size="icon"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100"
                onClick={() => {
                  const newAchievements = data.achievements.filter((_, i) => i !== idx);
                  onUpdate({ achievements: newAchievements });
                }}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Brand Content */}
      <MediaGrid
        title="Brand Content"
        description="Your promotional content and collaborations"
        galleryKey="brandContent"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image', 'video']}
      />

      {/* Partnership Highlights */}
      <MediaGrid
        title="Partnership Highlights"
        description="Showcase your brand partnerships and sponsorships"
        galleryKey="partnerships"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />

      {/* Media Kit */}
      <MediaGrid
        title="Media Kit"
        description="Downloadable press materials and brand assets"
        galleryKey="mediaKit"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />
    </>
  );
}
