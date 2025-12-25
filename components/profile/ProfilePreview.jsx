'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, Store, Mail, MapPin, Phone, Globe, FileText, Target, Lightbulb } from 'lucide-react';

export default function ProfilePreview({ profile }) {
  const countryFlags = {
    US: '🇺🇸',
    GB: '🇬🇧',
    CA: '🇨🇦',
    AU: '🇦🇺',
    KR: '🇰🇷',
    JP: '🇯🇵',
    DE: '🇩🇪',
    FR: '🇫🇷',
  };

  // Tell My Story Theme - Timeline Focus
  const renderTellMyStory = () => (
    <div className="space-y-3">
      {/* Header Ad */}
      {profile.profileAds?.enabled && profile.profileAds.headerAd && (
        <div className="bg-muted/50 border rounded p-2 text-center">
          <p className="text-xs text-muted-foreground">Header Ad</p>
        </div>
      )}

      {profile.bio && (
        <div className="p-3 bg-muted/30 rounded">
          <h3 className="font-semibold mb-1 text-xs" style={{ color: profile.accentColor }}>My Story</h3>
          <p className="text-xs text-muted-foreground line-clamp-3">{profile.bio}</p>
        </div>
      )}

      {/* Timeline - Distinctive Feature */}
      {profile.milestones && profile.milestones.some(m => m.year) && (
        <div className="p-3 border-l-4 rounded" style={{ borderColor: profile.accentColor }}>
          <h3 className="font-semibold mb-2 text-xs flex items-center gap-1" style={{ color: profile.accentColor }}>
            <Lightbulb className="w-3 h-3" />
            My Journey
          </h3>
          <div className="space-y-2">
            {profile.milestones.filter(m => m.year).slice(0, 3).map((milestone, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                  style={{ backgroundColor: profile.accentColor }}
                >
                  {milestone.year}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-xs">{milestone.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Show My Cause Theme - Impact Focus
  const renderShowMyCause = () => (
    <div className="space-y-3">
      {/* Header Ad */}
      {profile.profileAds?.enabled && profile.profileAds.headerAd && (
        <div className="bg-muted/50 border rounded p-2 text-center">
          <p className="text-xs text-muted-foreground">Header Ad</p>
        </div>
      )}

      {profile.bio && (
        <div className="p-3 rounded" style={{ backgroundColor: profile.accentColor + '20' }}>
          <h3 className="font-semibold mb-1 text-xs flex items-center gap-1" style={{ color: profile.accentColor }}>
            <Target className="w-3 h-3" />
            Our Mission
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-3">{profile.bio}</p>
        </div>
      )}

      {/* Call to Action - Distinctive */}
      <div className="p-3 border-2 rounded" style={{ borderColor: profile.accentColor }}>
        <h3 className="font-semibold mb-2 text-xs text-center" style={{ color: profile.accentColor }}>
          Make an Impact
        </h3>
        <Button size="sm" className="w-full h-6 text-xs" style={{ backgroundColor: profile.accentColor }}>
          Support This Cause
        </Button>
      </div>
    </div>
  );

  // Open for Work Theme - Portfolio Focus
  const renderOpenForWork = () => (
    <div className="space-y-3">
      {/* Header Ad */}
      {profile.profileAds?.enabled && profile.profileAds.headerAd && (
        <div className="bg-muted/50 border rounded p-2 text-center">
          <p className="text-xs text-muted-foreground">Header Ad</p>
        </div>
      )}

      <div className="p-3 bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded border-2 border-green-500/30">
        <Badge className="bg-green-500 text-white text-xs mb-2">AVAILABLE FOR HIRE</Badge>
        <h3 className="font-semibold text-xs mb-1">Professional Services</h3>
        <p className="text-xs text-muted-foreground line-clamp-2">{profile.bio || 'Looking for new opportunities'}</p>
      </div>

      {/* Portfolio Grid - Distinctive */}
      {profile.gallery && profile.gallery.some(g => g.url) && (
        <div>
          <h3 className="font-semibold mb-2 text-xs" style={{ color: profile.accentColor }}>Portfolio</h3>
          <div className="grid grid-cols-2 gap-1">
            {profile.gallery.filter(g => g.url).slice(0, 4).map((item, idx) => (
              <div key={idx} className="relative aspect-square rounded overflow-hidden bg-muted border-2 border-muted-foreground/20">
                {item.type === 'image' && <img src={item.url} alt={item.caption} className="w-full h-full object-cover" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Showcase Gallery Theme - Visual Focus
  const renderShowcaseGallery = () => (
    <div className="space-y-3">
      {/* Header Ad */}
      {profile.profileAds?.enabled && profile.profileAds.headerAd && (
        <div className="bg-muted/50 border rounded p-2 text-center">
          <p className="text-xs text-muted-foreground">Header Ad</p>
        </div>
      )}

      {profile.bio && (
        <div className="text-center p-3">
          <h3 className="font-semibold mb-1 text-xs" style={{ color: profile.accentColor }}>About My Work</h3>
          <p className="text-xs text-muted-foreground line-clamp-2">{profile.bio}</p>
        </div>
      )}

      {/* Masonry Gallery - Distinctive */}
      {profile.gallery && profile.gallery.some(g => g.url) && (
        <div>
          <h3 className="font-semibold mb-2 text-xs text-center" style={{ color: profile.accentColor }}>Gallery</h3>
          <div className="grid grid-cols-2 gap-1">
            {profile.gallery.filter(g => g.url).slice(0, 6).map((item, idx) => (
              <div key={idx} className={`relative rounded overflow-hidden bg-muted ${idx === 0 ? 'col-span-2 aspect-video' : 'aspect-square'}`}>
                {item.type === 'image' && (
                  <img src={item.url} alt={item.caption} className="w-full h-full object-cover" />
                )}
                {item.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1">
                    <p className="text-xs text-white truncate">{item.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Brand Ambassador Theme - Stats Focus
  const renderBrandAmbassador = () => (
    <div className="space-y-3">
      {/* Header Ad */}
      {profile.profileAds?.enabled && profile.profileAds.headerAd && (
        <div className="bg-muted/50 border rounded p-2 text-center">
          <p className="text-xs text-muted-foreground">Header Ad</p>
        </div>
      )}

      {/* Stats Dashboard - Distinctive */}
      {profile.stats && profile.stats.some(s => s.label) && (
        <div className="p-3 rounded" style={{ backgroundColor: profile.accentColor + '10' }}>
          <h3 className="font-semibold mb-2 text-xs text-center" style={{ color: profile.accentColor }}>
            My Reach
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {profile.stats.filter(s => s.label).slice(0, 4).map((stat, idx) => (
              <div key={idx} className="text-center p-2 rounded bg-background">
                <p className="text-sm font-bold" style={{ color: profile.accentColor }}>{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {profile.bio && (
        <div className="p-3">
          <h3 className="font-semibold mb-1 text-xs" style={{ color: profile.accentColor }}>About</h3>
          <p className="text-xs text-muted-foreground line-clamp-3">{profile.bio}</p>
        </div>
      )}

      {/* Achievements - Distinctive */}
      {profile.achievements && profile.achievements.some(a => a) && (
        <div className="p-3 border rounded">
          <h3 className="font-semibold mb-2 text-xs" style={{ color: profile.accentColor }}>Achievements</h3>
          <div className="space-y-1">
            {profile.achievements.filter(a => a).slice(0, 3).map((achievement, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: profile.accentColor }} />
                <p className="text-xs">{achievement}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-background text-sm max-h-[600px] overflow-y-auto">
      {/* Hero Section */}
      <div className="relative w-full h-32">
        {profile.heroMedia?.type === 'image' && profile.heroMedia.url ? (
          <img src={profile.heroMedia.url} alt="Hero" className="w-full h-full object-cover" />
        ) : profile.heroMedia?.type === 'video' && profile.heroMedia.videoUrl ? (
          <div className="w-full h-full flex items-center justify-center bg-black/20">
            <p className="text-white text-xs">Video: {profile.heroMedia.videoUrl.substring(0, 30)}...</p>
          </div>
        ) : (
          <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${profile.accentColor}40 0%, ${profile.accentColor}10 100%)` }} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="flex items-end gap-2 mb-1">
            <span className="text-lg">{countryFlags[profile.country]}</span>
            <h2 className="text-lg font-bold text-white truncate">{profile.displayName}</h2>
          </div>
          <p className="text-xs text-white/90 truncate mb-2">{profile.tagline}</p>
          <div className="flex gap-2">
            <Button size="sm" className="h-6 text-xs px-2" style={{ backgroundColor: profile.accentColor }}>
              <Store className="w-3 h-3 mr-1" />
              Aisle
            </Button>
            {profile.tipJar?.enabled && (
              <Button size="sm" variant="outline" className="h-6 text-xs px-2 bg-background/80">
                <Heart className="w-3 h-3 mr-1" />
                Tip
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 grid grid-cols-3 gap-3">
        {/* Main Content - Changes Based on Theme */}
        <div className="col-span-2 space-y-3">
          {profile.theme === 'tell-my-story' && renderTellMyStory()}
          {profile.theme === 'show-my-cause' && renderShowMyCause()}
          {profile.theme === 'open-for-work' && renderOpenForWork()}
          {profile.theme === 'showcase-gallery' && renderShowcaseGallery()}
          {profile.theme === 'brand-ambassador' && renderBrandAmbassador()}

          {/* In-Content Ad */}
          {profile.profileAds?.enabled && profile.profileAds.inContentAd && (
            <div className="bg-muted/50 border rounded p-2 text-center">
              <p className="text-xs text-muted-foreground">In-Content Ad</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-3">
          {/* Sidebar Ad */}
          {profile.profileAds?.enabled && profile.profileAds.sidebarAd && (
            <div className="bg-muted/50 border rounded p-2 text-center aspect-square flex items-center justify-center">
              <p className="text-xs text-muted-foreground">Sidebar Ad</p>
            </div>
          )}

          {/* Contact Card */}
          <div className="border rounded p-2 space-y-1.5 bg-card">
            <h3 className="font-semibold text-xs">Contact</h3>
            {profile.location && (
              <div className="flex items-center gap-1.5 text-xs">
                <MapPin className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{profile.location}</span>
              </div>
            )}
            {profile.email && (
              <div className="flex items-center gap-1.5 text-xs">
                <Mail className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
            )}
            {profile.phone && (
              <div className="flex items-center gap-1.5 text-xs">
                <Phone className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{profile.phone}</span>
              </div>
            )}
            {profile.website && (
              <div className="flex items-center gap-1.5 text-xs">
                <Globe className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <span className="truncate">{profile.website}</span>
              </div>
            )}
          </div>

          {/* Tip Jar */}
          {profile.tipJar?.enabled && (
            <div className="border rounded p-2 bg-card">
              <h3 className="font-semibold text-xs mb-1.5 flex items-center gap-1">
                <Heart className="w-3 h-3" style={{ color: profile.accentColor }} />
                {profile.tipJar.title}
              </h3>
              {profile.tipJar.description && (
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{profile.tipJar.description}</p>
              )}
              <div className="grid grid-cols-2 gap-1">
                {profile.tipJar.presets.slice(0, 4).map((amount, idx) => (
                  <Button key={idx} size="sm" variant="outline" className="h-6 text-xs">
                    ${amount}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
