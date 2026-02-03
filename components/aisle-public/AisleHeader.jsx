'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Twitter, Instagram, Globe, Music, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const socialIcons = {
  twitter: Twitter,
  instagram: Instagram,
  website: Globe,
  tiktok: Music,
  twitch: Music,
};

export default function AisleHeader({ creator, settings }) {
  const { headerStyle } = settings;
  const isOwner = creator?.isOwner;
  console.log('AisleHeader isOwner =', isOwner);

  // Prefer aisle settings, fall back to legacy fields
  const title =
    creator.aisleSettings?.title ||
    creator.name ||
    creator.profile?.displayName ||
    creator.username;

  const description =
    creator.aisleSettings?.description ||
    creator.bio ||
    '';

  const banner =
    creator.aisleSettings?.heroImage ||
    creator.banner ||
    creator.bannerUrl;

  const avatar =
    creator.aisleSettings?.logo ||
    creator.avatar ||
    creator.avatarUrl;

  const socialLinks =
    creator.aisleSettings?.socialLinks ||
    creator.socialLinks ||
    creator.socials ||
    {};


  // Full Banner Header
if (headerStyle === 'full-banner') {
  return (
    <div className="relative">
      {/* Banner Image */}
      <div className="h-64 md:h-80 relative overflow-hidden">
        {banner ? (
          <Image
            src={banner || '/placeholder-banner.png'}
            alt={`${title} banner`}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary/20 to-purple-600/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

              {/* Owner Edit Button */}
// In AisleHeader
{creator.isOwner && (
  <div className="fixed bottom-6 right-6 z-[9999]">
    <Button asChild className="bg-red-500 text-white">
      <Link href="/aisle-settings">Edit Aisle</Link>
    </Button>
  </div>
)}





      {/* Profile Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="max-w-7xl mx-auto flex items-end gap-6">
          {/* Avatar */}
          <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-background overflow-hidden flex-shrink-0">
            {avatar ? (
              <Image
                src={avatar || '/placeholder-avatar.png'}
                alt={title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                {title?.charAt(0) || '?'}
              </div>
            )}
          </div>

          {/* Creator Info */}
          <div className="flex-1 pb-2">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {title}
            </h1>
            <p className="text-gray-200 text-sm md:text-base mb-3">
              {description}
            </p>

            {/* Social Links & Profile Link */}
            <div className="flex gap-3 items-center flex-wrap">
              <Button
                variant="outline"
                size="sm"
                asChild
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <Link href={`/profile/${creator.username || creator.slug}`}>
                  <User className="w-4 h-4 mr-2" />
                  View Profile
                </Link>
              </Button>
              {Object.entries(socialLinks).map(([platform, url]) => {
                if (!url) return null;
                const Icon = socialIcons[platform];
                if (!Icon) return null;
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-primary transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

  /// Compact Header
if (headerStyle === 'compact') {
  return (
    <div className="border-b border-border">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
            {avatar ? (
              <Image
                src={avatar || '/placeholder-avatar.png'}
                alt={title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold">
                {title?.charAt(0) || '?'}
              </div>
            )}
          </div>

          {/* Creator Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-1">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          {/* Social Links */}
          <div className="flex gap-2">
            {Object.entries(socialLinks).map(([platform, url]) => {
              if (!url) return null;
              const Icon = socialIcons[platform];
              if (!Icon) return null;
              return (
                <Button
                  key={platform}
                  variant="ghost"
                  size="icon"
                  asChild
                >
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <Icon className="w-4 h-4" />
                  </a>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}


// Minimal Header (default)
return (
  <div className="border-b border-border">
    <div className="max-w-7xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-full overflow-hidden">
            {avatar ? (
              <Image
                src={avatar || '/placeholder-avatar.png'}
                alt={title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold">
                {title?.charAt(0) || '?'}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold">{title}</h1>
            <p className="text-xs text-muted-foreground">
              {creator.tagline || description || 'Creator'}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {Object.entries(socialLinks).map(([platform, url]) => {
            if (!url) return null;
            const Icon = socialIcons[platform];
            if (!Icon) return null;
            return (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Icon className="w-4 h-4" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </div>
);
}
