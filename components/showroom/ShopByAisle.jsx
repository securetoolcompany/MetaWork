'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import CreatorCard from '@/components/showroom/CreatorCard';
import FeaturedCreators from '@/components/showroom/FeaturedCreators';
import { Filter, Star, Loader2 } from 'lucide-react';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import React from 'react';

const artCategories = [
  { id: 'all', name: 'All Styles' },
  { id: 'anime', name: 'Anime & Manga' },
  { id: 'photography', name: 'Photography' },
  { id: 'digital', name: 'Digital Art' },
  { id: 'abstract', name: 'Abstract' },
  { id: 'illustration', name: 'Illustration' },
];

export default function ShopByAisle({ searchQuery }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('trending');
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch creators from API
  useEffect(() => {
    async function fetchCreators() {
      try {
        setLoading(true);
        const response = await fetch('/api/showroom');
        const data = await response.json();
        
        if (data.success) {
          // Map API response to expected format for CreatorCard
          const mappedCreators = data.creators.map(c => ({
            id: c.id,
            slug: c.username || c.id,
            name: c.name || c.username || 'Creator',
            username: c.username,
            avatarUrl: c.avatar || '/default-avatar.png',
            bannerUrl: c.banner || 'https://placehold.co/800x200/1a1a2e/e94560?text=Creator',
            bio: c.bio || '',
            category: c.category || 'Creator',
            membershipTier: c.membershipTier,
            stats: {
              totalProducts: c.totalProducts || 0,
              totalSales: c.totalSales || 0,
              trending: c.trending || false,
              featured: c.membershipTier === 'premium' || c.membershipTier === 'pro'
            }
          }));
          setCreators(mappedCreators);
        } else {
          setError(data.error || 'Failed to load creators');
        }
      } catch (err) {
        console.error('Error fetching creators:', err);
        setError('Failed to load creators');
      } finally {
        setLoading(false);
      }
    }
    
    fetchCreators();
  }, []);

  const filteredCreators = useMemo(() => {
    let filtered = [...creators];

    if (searchQuery) {
      filtered = filtered.filter(c =>
        (c.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (c.bio?.toLowerCase() || '').includes(searchQuery.toLowerCase())
      );
    }

    if (sortBy === 'trending') {
      filtered.sort((a, b) => {
        if (a.stats?.trending && !b.stats?.trending) return -1;
        if (!a.stats?.trending && b.stats?.trending) return 1;
        return (b.stats?.totalSales || 0) - (a.stats?.totalSales || 0);
      });
    } else if (sortBy === 'newest') {
      filtered.reverse();
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => (b.stats?.totalSales || 0) - (a.stats?.totalSales || 0));
    }

    return filtered;
  }, [creators, searchQuery, selectedCategory, sortBy]);

  const featuredCreators = useMemo(() => 
    creators.filter(c => c.stats?.featured),
    [creators]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading creators...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-12 text-center">
        <h3 className="text-xl font-semibold mb-2 text-red-500">Error</h3>
        <p className="text-muted-foreground">{error}</p>
      </Card>
    );
  }

  return (
    <div className="flex gap-6">
      <div className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-20">
          <AisleAdPlacement type="sidebar" accentColor="#3b82f6" />
        </div>
      </div>

      <div className="flex-1">
        {featuredCreators.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-6 h-6 text-yellow-500" />
              <h2 className="text-3xl font-bold">Featured Creators</h2>
            </div>
            <FeaturedCreators creators={featuredCreators} />
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Art Styles</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {artCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">All Creators ({filteredCreators.length})</h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 rounded-md border bg-background"
          >
            <option value="trending">Trending</option>
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {filteredCreators.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCreators.map((creator, index) => (
              <React.Fragment key={creator.slug || creator.id}>
                <CreatorCard creator={creator} />
                {(index + 1) % 9 === 0 && index < filteredCreators.length - 1 && (
                  <div className="col-span-1 md:col-span-2 lg:col-span-3">
                    <AisleAdPlacement type="in-grid" accentColor="#3b82f6" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No creators available</h3>
            <p className="text-muted-foreground">Check back later for new creators</p>
          </Card>
        )}
      </div>
    </div>
  );
}
