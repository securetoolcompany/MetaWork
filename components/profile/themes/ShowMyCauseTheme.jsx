'use client';

import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Video } from 'lucide-react';
import { toast } from 'sonner';
import MediaGrid from '@/components/profile/MediaGrid';

export default function ShowMyCauseTheme({ data, onUpdate, accentColor }) {
  return (
    <>
      {/* Mission Statement */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <h2 className="text-2xl font-bold mb-4" style={{ color: accentColor }}>Mission Statement</h2>
        <Textarea
          value={data.mission || ''}
          onChange={(e) => onUpdate({ mission: e.target.value })}
          placeholder="What drives your cause? What change do you want to see?"
          rows={4}
        />
      </div>

      {/* Mission Video - Single Slot */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <h2 className="text-2xl font-bold mb-4" style={{ color: accentColor }}>Mission Video</h2>
        {data.missionVideo?.url ? (
          <div className="relative group">
            {data.missionVideo.type === 'youtube' ? (
              <iframe
                src={data.missionVideo.url}
                className="w-full aspect-video rounded-lg"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video src={data.missionVideo.url} controls className="w-full rounded-lg" />
            )}
            <Button
              size="sm"
              variant="destructive"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
              onClick={() => onUpdate({ missionVideo: null })}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
              <Video className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm font-medium">Upload Video</p>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      onUpdate({ missionVideo: { type: 'video', url: reader.result } });
                      toast.success('Video uploaded!');
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
            <div className="text-center text-sm text-muted-foreground">or</div>
            <div className="flex gap-2">
              <Input placeholder="Paste YouTube URL" />
              <Button onClick={() => {
                const url = document.querySelector('input[placeholder="Paste YouTube URL"]').value;
                if (url) {
                  const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1];
                  if (videoId) {
                    onUpdate({ missionVideo: { type: 'youtube', url: `https://www.youtube.com/embed/${videoId}` } });
                    toast.success('YouTube video added!');
                  }
                }
              }}>Add</Button>
            </div>
          </div>
        )}
      </div>

      {/* Impact Metrics */}
      <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: accentColor }}>Impact Metrics</h2>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              const newStats = [...(data.stats || []), { label: '', value: '' }];
              onUpdate({ stats: newStats });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Metric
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
                placeholder="1,234"
                className="text-center font-bold"
              />
              <Input
                value={stat.label}
                onChange={(e) => {
                  const newStats = [...data.stats];
                  newStats[idx].label = e.target.value;
                  onUpdate({ stats: newStats });
                }}
                placeholder="People Helped"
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

      {/* Impact Photos */}
      <MediaGrid
        title="Impact Photos"
        description="Show the difference your cause is making"
        galleryKey="impactPhotos"
        data={data}
        onUpdate={onUpdate}
        accentColor={accentColor}
        allowTypes={['image']}
      />
    </>
  );
}
