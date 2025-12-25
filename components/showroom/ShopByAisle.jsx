'use client';

import { useState, useMemo } from 'react';
import { creatorProfiles } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import CreatorCard from '@/components/showroom/CreatorCard';
import FeaturedCreators from '@/components/showroom/FeaturedCreators';
import { Filter, Star } from 'lucide-react';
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

  const filteredCreators = useMemo(() => {
    let creators = [...creatorProfiles];

    if (searchQuery) {
      creators = creators.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.bio.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (sortBy === 'trending') {
      creators.sort((a, b) => {
        if (a.stats.trending && !b.stats.trending) return -1;
        if (!a.stats.trending && b.stats.trending) return 1;
        return b.stats.totalSales - a.stats.totalSales;
      });
    } else if (sortBy === 'newest') {
      creators.reverse();
    } else if (sortBy === 'popular') {
      creators.sort((a, b) => b.stats.totalSales - a.stats.totalSales);
    }

    return creators;
  }, [searchQuery, selectedCategory, sortBy]);

  const featuredCreators = creatorProfiles.filter(c => c.stats.featured);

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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCreators.map((creator, index) => (
            <React.Fragment key={creator.slug}>
              <CreatorCard creator={creator} />
              {(index + 1) % 9 === 0 && index < filteredCreators.length - 1 && (
                <div className="col-span-1 md:col-span-2 lg:col-span-3">
                  <AisleAdPlacement type="in-grid" accentColor="#3b82f6" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
