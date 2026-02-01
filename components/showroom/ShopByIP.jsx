'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Loader2, Sparkles, TrendingUp, Star, Award, Image as ImageIcon } from 'lucide-react';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';

const ipCategories = [
  { id: 'all', name: 'All' },
  { id: 'Animals', name: 'Animals' },
  { id: 'Anime & Cartoons', name: 'Anime & Cartoons' },
  { id: 'Drawings & Paintings', name: 'Drawings & Paintings' },
  { id: 'Landscapes', name: 'Landscapes' },
  { id: 'Nature', name: 'Nature' },
  { id: 'abstract', name: 'Abstract' },
  { id: 'illustration', name: 'Illustration' },
  { id: 'logo', name: 'Logo' },
  { id: 'pattern', name: 'Pattern' },
];

export default function ShopByIP({ searchQuery }) {
  const [ipAssets, setIpAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // FETCH: Point this specifically to your ip-assets collection endpoint
  useEffect(() => {
    async function fetchIPAssets() {
      try {
        setLoading(true);
        // Correcting the path to match your folder structure
        const res = await fetch(`/api/showroom/ip-assets?q=${searchQuery}`);
        const data = await res.json();
        
        if (data.success) {
          setIpAssets(data.ipAssets || []);
        }
      } catch (error) {
        console.error('Failed to fetch IP assets:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchIPAssets();
  }, [searchQuery]);

  const filteredAssets = useMemo(() => {
    let filtered = [...ipAssets];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(asset => 
        asset.category === selectedCategory || 
        asset.tags?.includes(selectedCategory)
      );
    }

    if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    }

    return filtered;
  }, [ipAssets, selectedCategory, sortBy]);

  const featuredAssets = useMemo(() => ipAssets.slice(0, 3), [ipAssets]);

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
        {/* Featured Section */}
        {featuredAssets.length > 0 && (
          <div className="mb-12 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-6 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-6">
              <Award className="w-6 h-6 text-purple-500" />
              <h2 className="text-3xl font-bold">Featured Designs</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredAssets.map((asset) => (
                <FeaturedIPCard key={asset.id || asset._id} asset={asset} />
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Browse Design Library</h3>
          <div className="flex flex-wrap gap-2">
            {ipCategories.map((cat) => (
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

        {/* Assets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssets.map((asset, index) => (
            <React.Fragment key={asset.id || asset._id}>
              <IPAssetCard asset={asset} />
              {(index + 1) % 9 === 0 && (
                <div className="col-span-full">
                  <AisleAdPlacement type="in-grid" accentColor="#8b5cf6" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {filteredAssets.length === 0 && (
          <Card className="p-12 text-center">
            <ImageIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No designs found</h3>
          </Card>
        )}
      </div>
    </div>
  );
}

function IPAssetCard({ asset }) {
  return (
    <Link href={`/showroom/ip-asset/${asset.id || asset._id}`}>
      <Card className="group overflow-hidden cursor-pointer h-full transition-all hover:shadow-xl">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={asset.imageUrl || asset.fileUrl || '/placeholder-image.png'}
            alt={asset.name || 'IP Asset'}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
          />
          <Badge className="absolute top-3 left-3 bg-primary/90">Design Asset</Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="font-bold line-clamp-1">{asset.name || 'Untitled Design'}</h3>
          <p className="text-xs text-muted-foreground mt-1">Design by {asset.creatorName || 'MetaWork Creator'}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

function FeaturedIPCard({ asset }) {
  return (
    <Link href={`/showroom/ip-asset/${asset.id || asset._id}`}>
      <Card className="group relative aspect-square overflow-hidden rounded-xl">
        <Image
          src={asset.imageUrl || asset.fileUrl || '/placeholder-image.png'}
          alt={asset.name}
          fill
          className="object-cover transition-transform group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h4 className="font-bold line-clamp-1">{asset.name}</h4>
          <div className="flex items-center gap-1 text-xs text-yellow-400 mt-1">
            <Star className="w-3 h-3 fill-current" />
            <span>Premium Asset</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}