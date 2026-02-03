'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Twitter, Instagram, Globe, Music, User, Share2, QrCode, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const socialIcons = {
  twitter: Twitter,
  instagram: Instagram,
  website: Globe,
  tiktok: Music,
  twitch: Music,
};

export default function AisleHeader({ creator, settings }) {
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [qrImageSrc, setQrImageSrc] = useState('');
  const { headerStyle } = settings;
  const isOwner = creator?.isOwner;

  const aisleUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/aisle/${creator?.aisleSettings?.slug || creator?.username}`
    : '';

  // Generate QR code
  const generateQR = () => {
    const encoded = encodeURIComponent(aisleUrl);
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encoded}&color=000000&bgcolor=FFFFFF`;
    setQrImageSrc(qrSrc);
  };

  const handleShare = () => {
    setShowShareDialog(true);
    generateQR(); // Generate QR when dialog opens
  };

  const copyLink = () => {
    navigator.clipboard.writeText(aisleUrl).then(
      () => {
        toast.success('Link copied to clipboard!');
        setShowShareDialog(false);
      },
      () => toast.error('Could not copy link')
    );
  };

  const downloadQR = async () => {
    if (!qrImageSrc) return;

    try {
      const response = await fetch(qrImageSrc);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${creator?.username || 'aisle'}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('QR code downloaded!');
    } catch (e) {
      toast.error('Could not download the QR image');
    }
  };

  // ... rest of your existing code for title, description, banner, avatar, socialLinks ...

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
      <>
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
          {isOwner && (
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

                {/* Social Links & Action Buttons */}
                <div className="flex gap-3 items-center flex-wrap">
                  {/* Share Button */}
                  <Button
                    onClick={handleShare}
                    size="sm"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20 gap-2"
                    variant="outline"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>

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

        {/* Share Dialog */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Share This Aisle</DialogTitle>
              <DialogDescription>
                Share {title}'s aisle with others
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* QR Code Display */}
              {qrImageSrc && (
                <div className="flex flex-col items-center space-y-4">
                  <img
                    src={qrImageSrc}
                    alt="QR Code"
                    className="w-64 h-64 rounded-lg border-2 border-border"
                  />
                  <Button onClick={downloadQR} className="w-full gap-2">
                    <Download className="w-4 h-4" />
                    Download QR Code
                  </Button>
                </div>
              )}

              {/* Copy Link Button */}
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-muted rounded-md text-sm font-mono break-all">
                  {aisleUrl}
                </div>
                <Button onClick={copyLink} size="icon" variant="outline">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>

              <div className="text-xs text-muted-foreground text-center">
                Scan the QR code or copy the link to share
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // ... rest of your compact and minimal header styles remain the same ...
  
  // Compact Header
  if (headerStyle === 'compact') {
    return (
      <>
        <div className="border-b border-border">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center gap-4">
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

              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-1">{title}</h1>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleShare} size="sm" variant="outline" className="gap-2">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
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

        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Share This Aisle</DialogTitle>
              <DialogDescription>
                Share {title}'s aisle with others
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {qrImageSrc && (
                <div className="flex flex-col items-center space-y-4">
                  <img
                    src={qrImageSrc}
                    alt="QR Code"
                    className="w-64 h-64 rounded-lg border-2 border-border"
                  />
                  <Button onClick={downloadQR} className="w-full gap-2">
                    <Download className="w-4 h-4" />
                    Download QR Code
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-muted rounded-md text-sm font-mono break-all">
                  {aisleUrl}
                </div>
                <Button onClick={copyLink} size="icon" variant="outline">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>

              <div className="text-xs text-muted-foreground text-center">
                Scan the QR code or copy the link to share
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // Minimal Header (default) - same pattern
  return null;
}
