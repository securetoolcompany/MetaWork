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
  Plus,
  Trash2,
  GripVertical,
  Pencil,
  X,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import MediaGrid from '@/components/profile/MediaGrid';

export default function ProfileEditMode({ data, onUpdate }) {
  const [editingField, setEditingField] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  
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

            {/* ========== TELL MY STORY THEME ========== */}
            {data.theme === 'tell-my-story' && (
              <>
                {/* Video Bio - Single Slot */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Video Bio</h2>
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
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Timeline / Milestones</h2>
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
                  accentColor={data.accentColor}
                  allowTypes={['image', 'video', 'audio']}
                />
              </>
            )}

            {/* ========== SHOW MY CAUSE THEME ========== */}
            {data.theme === 'show-my-cause' && (
              <>
                {/* Mission Statement */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Mission Statement</h2>
                  <Textarea
                    value={data.mission || ''}
                    onChange={(e) => onUpdate({ mission: e.target.value })}
                    placeholder="What drives your cause? What change do you want to see?"
                    rows={4}
                  />
                </div>

                {/* Mission Video - Single Slot */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Mission Video</h2>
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
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Impact Metrics</h2>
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
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />
              </>
            )}

            {/* ========== OPEN FOR WORK THEME ========== */}
            {data.theme === 'open-for-work' && (
              <>
                {/* Availability */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Availability</h2>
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
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Skills</h2>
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
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />

                {/* Demo Videos */}
                <MediaGrid
                  title="Demo Videos"
                  description="Show your work in action"
                  galleryKey="demoVideos"
                  data={data}
                  onUpdate={onUpdate}
                  accentColor={data.accentColor}
                  allowTypes={['video']}
                />

                {/* Testimonials */}
                <MediaGrid
                  title="Client Testimonials"
                  description="Video or audio testimonials from clients"
                  galleryKey="testimonials"
                  data={data}
                  onUpdate={onUpdate}
                  accentColor={data.accentColor}
                  allowTypes={['video', 'audio']}
                />
              </>
            )}

            {/* ========== SHOWCASE GALLERY THEME ========== */}
            {data.theme === 'showcase-gallery' && (
              <>
                {/* Categories */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Categories</h2>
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
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />

                {/* Full Gallery */}
                <MediaGrid
                  title="Full Gallery"
                  description="All your artwork organized by categories"
                  galleryKey="fullGallery"
                  data={data}
                  onUpdate={onUpdate}
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />
              </>
            )}

            {/* ========== BRAND AMBASSADOR THEME ========== */}
            {data.theme === 'brand-ambassador' && (
              <>
                {/* Stats Dashboard */}
                <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-6 hover:border-primary/50 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Stats Dashboard</h2>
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
                    <h2 className="text-2xl font-bold" style={{ color: data.accentColor }}>Achievements</h2>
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
                  accentColor={data.accentColor}
                  allowTypes={['image', 'video']}
                />

                {/* Partnership Highlights */}
                <MediaGrid
                  title="Partnership Highlights"
                  description="Showcase your brand partnerships and sponsorships"
                  galleryKey="partnerships"
                  data={data}
                  onUpdate={onUpdate}
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />

                {/* Media Kit */}
                <MediaGrid
                  title="Media Kit"
                  description="Downloadable press materials and brand assets"
                  galleryKey="mediaKit"
                  data={data}
                  onUpdate={onUpdate}
                  accentColor={data.accentColor}
                  allowTypes={['image']}
                />
              </>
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
