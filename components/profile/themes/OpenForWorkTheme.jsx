'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
import MediaGrid from '@/components/profile/MediaGrid';

export default function OpenForWorkTheme({ data, onUpdate, accentColor }) {
  return (
    <>
      {/* Availability */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <h2 className="text-2xl font-bold mb-4" style={{ color: accentColor }}>Availability</h2>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.available || false}
            onChange={(e) => onUpdate({ available: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="font-medium">Available for hire</span>
        </label>
      </div>

      {/* Skills */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Skills</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newSkills = [...(data.skills || []), ''];
              onUpdate({ skills: newSkills });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Skill
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(data.skills || []).map((skill, idx) => (
            <div key={idx} className="flex items-center gap-2 border rounded-full px-3 py-1 group">
              <Input
                value={skill}
                onChange={(e) => {
                  const newSkills = [...data.skills];
                  newSkills[idx] = e.target.value;
                  onUpdate({ skills: newSkills });
                }}
                placeholder="Skill name"
                className="border-0 p-0 h-auto text-sm w-32 bg-transparent"
              />
              <Button
                size="icon"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100 h-4 w-4 p-0"
                onClick={() => {
                  const newSkills = data.skills.filter((_, i) => i !== idx);
                  onUpdate({ skills: newSkills });
                }}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Portfolio Grid */}
      <MediaGrid
        title="Portfolio"
        description="Showcase your best work and projects"
        galleryKey="portfolio"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />

      {/* Demo Videos */}
      <MediaGrid
        title="Demo Videos"
        description="Show your work in action"
        galleryKey="demoVideos"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['video']}
      />

      {/* Testimonials */}
      <MediaGrid
        title="Client Testimonials"
        description="Video or audio testimonials from clients"
        galleryKey="testimonials"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['video', 'audio']}
      />
    </>
  );
}
