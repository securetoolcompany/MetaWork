'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, Store, TrendingUp, Star, Sparkles, Award, Users, Package } from 'lucide-react';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';

const creatorCategories = [
  { id: 'all', name: 'All Creators' },
  { id: 'established', name: 'Established', minProducts: 5 },
  { id: 'emerging', name: 'Emerging', maxProducts: 5 },
  { id: 'trending', name: 'Trending', minViews: 1000 },
  { id: 'curated', name: 'Curated', verified: true },
];

export default function ShopByAisle({ searchQuery }) {
  const [aisles, setAisles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('trending');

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

  const filteredAisles = useMemo(() => {
    let filtered = [...aisles];

    if (selectedCategory !== 'all') {
      const category = creatorCategories.find(c => c.id === selectedCategory);
      if (category) {
        filtered = filtered.filter(aisle => {
          if (category.minProducts && aisle.totalProducts < category.minProducts) return false;
          if (category.maxProducts && aisle.totalProducts > category.maxProducts) return false;
          if (category.minViews && (aisle.metrics?.views || 0) < category.minViews) return false;
          if (category.verified && !aisle.user?.verified) return false;
          return true;
        });
      }
    }

    if (sortBy === 'trending') {
      filtered.sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0));
    } else if (sortBy === 'products') {
      filtered.sort((a, b) => b.totalProducts - a.totalProducts);
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'followers') {
      filtered.sort((a, b) => (b.user?.stats?.followers || 0) - (a.user?.stats?.followers || 0));
    }

    return filtered;
  }, [aisles, selectedCategory, sortBy]);

  const featuredCreators = useMemo(() => 
    aisles
      .filter(a => a.user?.verified || a.totalProducts > 5)
      .slice(0, 3),
    [aisles]
  );

  const trendingCreators = useMemo(() => 
    [...aisles]
      .filter(a => (a.metrics?.views || 0) > 500)
      .sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))
      .slice(0, 4),
    [aisles]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <div className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-20">
          <AisleAdPlacement type="sidebar" accentColor="#8b5cf6" />
        </div>
      </div>

      <div className="flex-1">
        {/* Featured Creators */}
        {featuredCreators.length > 0 && (
          <div className="mb-12 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-lg p-6 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-6">
              <Award className="w-6 h-6 text-purple-500" />
              <h2 className="text-3xl font-bold">Featured Creators</h2>
              <Badge className="bg-purple-500 text-white">Curated Selection</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCreators.map((aisle) => (
                <FeaturedAisleCard key={aisle.id} aisle={aisle} />
              ))}
            </div>
          </div>
        )}

        {/* Trending Creators */}
        {trendingCreators.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-green-500" />
              <h2 className="text-3xl font-bold">Trending Creators</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trendingCreators.map((aisle) => (
                <CompactAisleCard key={aisle.id} aisle={aisle} />
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Browse Creators</h3>
          <div className="flex flex-wrap gap-2">
            {creatorCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
                {selectedCategory === cat.id && (
                  <Badge className="ml-2" variant="secondary">
                    {filteredAisles.length}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">
            {selectedCategory === 'all' ? 'All Creators' : creatorCategories.find(c => c.id === selectedCategory)?.name}
            <span className="text-muted-foreground text-base ml-2">({filteredAisles.length} aisles)</span>
          </h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 rounded-md border bg-background"
          >
            <option value="trending">Most Viewed</option>
            <option value="products">Most Products</option>
            <option value="followers">Most Followers</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {/* Aisles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAisles.map((aisle, index) => (
            <React.Fragment key={aisle.id}>
              <AisleCard aisle={aisle} />
              {(index + 1) % 9 === 0 && index < filteredAisles.length - 1 && (
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                  <AisleAdPlacement type="in-grid" accentColor="#8b5cf6" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {filteredAisles.length === 0 && (
          <Card className="p-12 text-center">
            <Store className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No creators found</h3>
            <p className="text-muted-foreground">Try adjusting your filters</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function FeaturedAisleCard({ aisle }) {
  const { user, totalProducts } = aisle;
  if (!user) return null;

  return (
    <Link href={`/aisle/${aisle.slug}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] h-full">
        <div className="relative h-40 overflow-hidden">
          <Image
            src={aisle.headerImage || '/placeholder-banner.png'}
            alt={aisle.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          <Badge className="absolute top-3 left-3 bg-yellow-500 text-black">
            <Sparkles className="w-3 h-3 mr-1" />
            Featured
          </Badge>

          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
            <div className="w-20 h-20 rounded-full border-4 border-background overflow-hidden bg-card shadow-xl">
              <Image
                src={user.avatar || '/placeholder-avatar.png'}
                alt={user.name}
                width={80}
                height={80}
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <CardContent className="p-6 pt-12 text-center">
          <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">
            {user.name}
          </h3>
          
          {user.tagline && (
            <p className="text-sm text-muted-foreground mb-3">{user.tagline}</p>
          )}

          <div className="flex items-center justify-center gap-4 text-sm mb-3">
            <div className="flex items-center gap-1">
              <Package className="w-4 h-4 text-primary" />
              <span className="font-semibold">{totalProducts}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-blue-500" />
              <span className="font-semibold">{user.stats?.followers || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>4.8</span>
            </div>
          </div>

          {user.verified && (
            <Badge variant="outline" className="text-xs">
              <Award className="w-3 h-3 mr-1" />
              Verified Creator
            </Badge>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function CompactAisleCard({ aisle }) {
  const { user, totalProducts } = aisle;
  if (!user) return null;

  return (
    <Link href={`/aisle/${aisle.slug}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={aisle.headerImage || user.avatar || '/placeholder-banner.png'}
            alt={user.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          
          <Badge className="absolute top-2 right-2 bg-green-500 text-white">
            <TrendingUp className="w-3 h-3 mr-1" />
            Hot
          </Badge>

          <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
            <h4 className="font-bold text-sm mb-1 line-clamp-1">{user.name}</h4>
            <p className="text-xs opacity-90">{totalProducts} products</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

function AisleCard({ aisle }) {
  const { user, totalProducts, metrics } = aisle;
  if (!user) return null;

  return (
    <Link href={`/aisle/${aisle.slug}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] h-full">
        <div className="relative h-32 overflow-hidden bg-gradient-to-r from-primary/20 to-primary/5">
          <Image
            src={aisle.headerImage || '/placeholder-banner.png'}
            alt={aisle.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {metrics?.views > 1000 && (
            <Badge className="absolute top-3 right-3 bg-green-500 text-white">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}
        </div>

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
            <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
              {user.name}
            </h3>
            
            {user.tagline && (
              <p className="text-xs text-muted-foreground mb-2">{user.tagline}</p>
            )}

            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {aisle.description}
            </p>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Store className="w-4 h-4 text-primary" />
                  <span className="font-semibold">{totalProducts}</span>
                  <span className="text-muted-foreground">items</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4 text-blue-500" />
                  <span className="font-semibold">{user.stats?.followers || 0}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span>4.8</span>
              </div>
            </div>

            {user.verified && (
              <div className="mt-3 pt-3 border-t">
                <Badge variant="outline" className="text-xs">
                  <Award className="w-3 h-3 mr-1" />
                  Verified Creator
                </Badge>
              </div>
            )}
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}

