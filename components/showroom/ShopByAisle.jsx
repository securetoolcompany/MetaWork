'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, Store, TrendingUp, Star } from 'lucide-react';

export default function ShopByAisle({ searchQuery }) {
  const [aisles, setAisles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAisles() {
      setLoading(true);
      try {
        const res = await fetch(`/api/showroom/aisles?q=${searchQuery}`);
        const data = await res.json();
        setAisles(data.aisles || []);
      } catch (error) {
        console.error('Failed to fetch aisles:', error);
        setAisles([]);
      } finally {
        setLoading(false);
      }
    }
    fetchAisles();
  }, [searchQuery]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (aisles.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Store className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl font-semibold mb-2">No aisles found</h3>
        <p className="text-muted-foreground">Try adjusting your search</p>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {aisles.map((aisle) => (
          <AisleCard key={aisle.id} aisle={aisle} />
        ))}
      </div>
    </div>
  );
}

function AisleCard({ aisle }) {
  const { user, totalProducts, metrics, settings } = aisle;
  
  if (!user) return null;

  return (
    <Link href={`/aisle/${aisle.slug}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
        {/* Header Image */}
        <div className="relative h-32 overflow-hidden bg-gradient-to-r from-primary/20 to-primary/5">
          {aisle.headerImage && (
            <Image
              src={aisle.headerImage}
              alt={aisle.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          
          {/* Trending Badge */}
          {metrics?.views > 1000 && (
            <Badge className="absolute top-3 right-3 bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}
        </div>

        {/* Creator Avatar & Info */}
        <div className="relative px-4">
          <div className="relative -mt-8 mb-4">
            <div className="w-16 h-16 rounded-full border-4 border-background overflow-hidden bg-card shadow-lg">
              <Image
                src={user.avatar || '/placeholder-avatar.png'}
                alt={user.name}
                width={64}
                height={64}
                className="object-cover"
              />
            </div>
          </div>

          <CardContent className="p-4 pt-0">
            {/* Creator Name */}
            <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
              {user.name}
            </h3>
            
            {/* Tagline */}
            {user.tagline && (
              <p className="text-xs text-muted-foreground mb-2">{user.tagline}</p>
            )}

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {aisle.description}
            </p>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Store className="w-4 h-4 text-primary" />
                  <span className="font-semibold">{totalProducts}</span>
                  <span className="text-muted-foreground">products</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span>4.8</span>
              </div>
            </div>

            {/* Theme Badge */}
            {settings?.theme && (
              <div className="mt-3 pt-3 border-t">
                <Badge variant="outline" className="text-xs">
                  {settings.theme} theme
                </Badge>
              </div>
            )}
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}
