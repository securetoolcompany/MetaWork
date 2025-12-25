'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Package, ShoppingCart, ExternalLink } from 'lucide-react';

export default function CreatorCard({ creator }) {
  return (
    <Link href={`/aisle/${creator.slug}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
        {/* Banner */}
        <div className="relative h-32 overflow-hidden">
          <Image
            src={creator.bannerUrl}
            alt={`${creator.name} banner`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Trending Badge */}
          {creator.stats.trending && (
            <Badge className="absolute top-3 right-3 bg-green-500 text-white border-0">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}

          {/* Avatar */}
          <div className="absolute -bottom-8 left-4 w-16 h-16 rounded-full border-4 border-background overflow-hidden">
            <Image
              src={creator.avatarUrl}
              alt={creator.name}
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 pt-10">
          <div className="mb-3">
            <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors">
              {creator.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{creator.bio}</p>
          </div>

          {/* Category Badge */}
          <Badge variant="secondary" className="mb-3">
            {creator.category}
          </Badge>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <Package className="w-4 h-4 text-blue-500" />
              <span className="text-muted-foreground">{creator.stats.totalProducts} products</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ShoppingCart className="w-4 h-4 text-green-500" />
              <span className="text-muted-foreground">{creator.stats.totalSales} sales</span>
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