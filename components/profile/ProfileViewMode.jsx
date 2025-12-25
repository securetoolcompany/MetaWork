'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Store, Mail, MapPin, Phone, Globe } from 'lucide-react';

export default function ProfileViewMode({ data }) {
  const countryFlags = {
    US: '🇺🇸', GB: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺',
    KR: '🇰🇷', JP: '🇯🇵', DE: '🇩🇪', FR: '🇫🇷',
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative w-full h-[400px]">
        {data.heroMedia?.type === 'image' && data.heroMedia.url ? (
          <img src={data.heroMedia.url} alt="Hero" className="w-full h-full object-cover" />
        ) : data.heroMedia?.type === 'video' && data.heroMedia.videoUrl ? (
          <iframe
            className="w-full h-full"
            src={data.heroMedia.videoUrl}
            title="Profile video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br" style={{
            backgroundImage: `linear-gradient(135deg, ${data.accentColor}40 0%, ${data.accentColor}10 100%)`
          }} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end gap-2 mb-2">
              <span className="text-4xl">{countryFlags[data.country]}</span>
              <h1 className="text-4xl md:text-5xl font-bold text-white">{data.displayName}</h1>
            </div>
            <p className="text-xl text-white/90 mb-4">{data.tagline}</p>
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
            {data.bio && (
              <div>
                <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>About</h2>
                {data.bio.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-4 text-muted-foreground">{paragraph}</p>
                ))}
              </div>
            )}

            {/* Tell My Story - Timeline */}
            {data.theme === 'tell-my-story' && data.milestones && data.milestones.some(m => m.year) && (
              <div>
                <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>My Journey</h2>
                <div className="space-y-6">
                  {data.milestones.filter(m => m.year).map((milestone, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-sm"
                          style={{ backgroundColor: data.accentColor }}
                        >
                          {milestone.year}
                        </div>
                        {idx < data.milestones.filter(m => m.year).length - 1 && (
                          <div className="w-0.5 flex-1 my-2" style={{ backgroundColor: data.accentColor + '40' }} />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <h3 className="font-semibold text-lg mb-1">{milestone.title}</h3>
                        <p className="text-muted-foreground">{milestone.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Show My Cause */}
            {data.theme === 'show-my-cause' && (
              <>
                {data.mission && (
                  <div className="p-6 rounded-lg" style={{ backgroundColor: data.accentColor + '20' }}>
                    <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Our Mission</h2>
                    <p className="text-muted-foreground">{data.mission}</p>
                  </div>
                )}
                {data.stats && data.stats.some(s => s.label) && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Impact</h2>
                    <div className="grid grid-cols-2 gap-4">
                      {data.stats.filter(s => s.label).map((stat, idx) => (
                        <div key={idx} className="text-center p-4 rounded-lg border">
                          <p className="text-3xl font-bold" style={{ color: data.accentColor }}>{stat.value}</p>
                          <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Brand Ambassador */}
            {data.theme === 'brand-ambassador' && (
              <>
                {data.stats && data.stats.some(s => s.label) && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Stats</h2>
                    <div className="grid grid-cols-2 gap-4">
                      {data.stats.filter(s => s.label).map((stat, idx) => (
                        <div key={idx} className="text-center p-4 rounded-lg" style={{ backgroundColor: data.accentColor + '20' }}>
                          <p className="text-3xl font-bold" style={{ color: data.accentColor }}>{stat.value}</p>
                          <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {data.achievements && data.achievements.some(a => a) && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Achievements</h2>
                    <div className="space-y-2">
                      {data.achievements.filter(a => a).map((achievement, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: data.accentColor }} />
                          <span>{achievement}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Open for Work */}
            {data.theme === 'open-for-work' && data.skills && data.skills.some(s => s) && (
              <div>
                <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {data.skills.filter(s => s).map((skill, idx) => (
                    <Badge key={idx} style={{ backgroundColor: data.accentColor + '20', color: data.accentColor }}>
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Showcase Gallery */}
            {data.theme === 'showcase-gallery' && data.categories && data.categories.some(c => c) && (
              <div>
                <h2 className="text-2xl font-bold mb-4" style={{ color: data.accentColor }}>Collections</h2>
                <div className="flex flex-wrap gap-2">
                  {data.categories.filter(c => c).map((category, idx) => (
                    <Badge key={idx} variant="outline">{category}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <div className="p-6">
                <h3 className="font-semibold mb-4">Contact</h3>
                <div className="space-y-3">
                  {data.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{data.location}</span>
                    </div>
                  )}
                  {data.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <a href={`mailto:${data.email}`} className="hover:underline">{data.email}</a>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
