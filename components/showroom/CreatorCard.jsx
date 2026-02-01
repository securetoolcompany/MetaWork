'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Package, ShoppingCart, ExternalLink, User } from 'lucide-react';

export default function CreatorCard({ creator }) {
  const [bannerError, setBannerError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  
  // Ensure we have a valid link - use username first, fallback to id
  const creatorLink = creator.username || creator.slug || creator.id;
  const creatorName = creator.name || creator.username || creator.displayName || 'Creator';
  const creatorBio = creator.bio || '';
  const creatorCategory = creator.category || creator.membershipTier || 'Creator';
  
  // Get images with fallbacks
  const bannerUrl = creator.bannerUrl || creator.banner;
  const avatarUrl = creator.avatarUrl || creator.avatar;
  
  // Stats with fallbacks
  const stats = creator.stats || {};
  const totalProducts = stats.totalProducts || 0;
  const totalSales = stats.totalSales || 0;
  const isTrending = stats.trending || false;

  return (
    <Link href={`/aisle/${creatorLink}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
        {/* Banner */}
        <div className="relative h-32 overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/20">
          {bannerUrl && !bannerError ? (
            <Image
              src={bannerUrl}
              alt={`${creatorName} banner`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setBannerError(true)}
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Trending Badge */}
          {isTrending && (
            <Badge className="absolute top-3 right-3 bg-green-500 text-white border-0">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}

          {/* Avatar */}
          <div className="absolute -bottom-8 left-4 w-16 h-16 rounded-full border-4 border-background overflow-hidden bg-muted">
            {avatarUrl && !avatarError ? (
              <Image
                src={avatarUrl}
                alt={creatorName}
                fill
                className="object-cover"
                onError={() => setAvatarError(true)}
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10">
                <User className="w-8 h-8 text-primary/50" />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 pt-10">
          <div className="mb-3">
            <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors line-clamp-1">
              {creatorName}
            </h3>
            {creatorBio && (
              <p className="text-sm text-muted-foreground line-clamp-2">{creatorBio}</p>
            )}
          </div>

          {/* Category Badge */}
          <Badge variant="secondary" className="mb-3">
            {creatorCategory}
          </Badge>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <Package className="w-4 h-4 text-blue-500" />
              <span className="text-muted-foreground">{totalProducts} products</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ShoppingCart className="w-4 h-4 text-green-500" />
              <span className="text-muted-foreground">{totalSales} sales</span>
            </div>
          </div>

          {/* Visit Button */}
          <Button className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors gap-2">
            Visit Aisle
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </Link>
  );
}
