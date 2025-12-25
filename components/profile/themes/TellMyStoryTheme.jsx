'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Video, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import MediaGrid from '@/components/profile/MediaGrid';

export default function TellMyStoryTheme({ data, onUpdate, accentColor }) {
  const [youtubeUrl, setYoutubeUrl] = useState('');

  return (
    <>
      {/* Video Bio - Single Slot */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Video Bio</h2>
            <p className="text-sm text-muted-foreground">Share your story in video (single video)</p>
          </div>
        </div>

        {data.videoBio?.url ? (
          <div className="relative group">
            <video src={data.videoBio.url} controls className="w-full rounded-lg" />
            <Button
              size="sm"
              variant="destructive"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
              onClick={() => onUpdate({ videoBio: null })}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
              <Video className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm font-medium">Upload Video</p>
              <p className="text-xs text-muted-foreground mt-1">MP4, MOV up to 100MB</p>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      onUpdate({ videoBio: { type: 'video', url: reader.result } });
                      toast.success('Video uploaded!');
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
            <div className="text-center text-sm text-muted-foreground">or</div>
            <div className="flex gap-2">
              <Input
                placeholder="Paste YouTube URL here"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
              <Button
                onClick={() => {
                  if (youtubeUrl) {
                    const videoId = youtubeUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1];
                    if (videoId) {
                      onUpdate({ videoBio: { type: 'youtube', url: `https://www.youtube.com/embed/${videoId}` } });
                      setYoutubeUrl('');
                      toast.success('YouTube video added!');
                    } else {
                      toast.error('Invalid YouTube URL');
                    }
                  }
                }}
              >
                Add
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Timeline Section */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Timeline / Milestones</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newMilestones = [...(data.milestones || []), { year: '', title: '', description: '' }];
              onUpdate({ milestones: newMilestones });
              toast.success('Milestone added!');
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Milestone
          </Button>
        </div>

        {data.milestones && data.milestones.length > 0 ? (
          <div className="space-y-4">
            {data.milestones.map((milestone, idx) => (
              <div key={idx} className="flex gap-4 group">
                <div className="flex flex-col items-center">
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-move mb-2" />
                  <Input
                    value={milestone.year}
                    onChange={(e) => {
                      const newMilestones = [...data.milestones];
                      newMilestones[idx].year = e.target.value;
                      onUpdate({ milestones: newMilestones });
                    }}
                    placeholder="2024"
                    className="w-16 text-center"
                  />
                </div>
                <div className="flex-1 border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <Input
                        value={milestone.title}
                        onChange={(e) => {
                          const newMilestones = [...data.milestones];
                          newMilestones[idx].title = e.target.value;
                          onUpdate({ milestones: newMilestones });
                        }}
                        placeholder="Milestone title..."
                        className="font-semibold"
                      />
                      <Textarea
                        value={milestone.description}
                        onChange={(e) => {
                          const newMilestones = [...data.milestones];
                          newMilestones[idx].description = e.target.value;
                          onUpdate({ milestones: newMilestones });
                        }}
                        placeholder="Description..."
                        rows={2}
                      />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      onClick={() => {
                        const newMilestones = data.milestones.filter((_, i) => i !== idx);
                        onUpdate({ milestones: newMilestones });
                        toast.success('Milestone removed');
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground italic text-center py-8">
            No milestones yet. Click "Add Milestone" to get started.
          </p>
        )}
      </div>

      {/* Pictures from My Journey */}
      <MediaGrid
        title="Pictures from My Journey"
        description="Share photos, videos, and audio from your story"
        galleryKey="journeyMedia"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image', 'video', 'audio']}
      />
    </>
  );
}
