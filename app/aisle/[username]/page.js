'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AisleHeader from '@/components/aisle-public/AisleHeader';
import AisleCollectionGrid from '@/components/aisle-public/AisleCollectionGrid';
import AisleProductCard from '@/components/aisle-public/AisleProductCard';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import AisleTipJar from '@/components/aisle-public/AisleTipJar';
import AisleFooter from '@/components/aisle-public/AisleFooter';
import { Share2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import React from 'react';

// Default aisle settings
const defaultSettings = {
  theme: 'dark-professional',
  accentColor: '#3b82f6',
  showBanner: true,
  showBio: true,
  showSocials: true,
  defaultSort: 'newest',
  productsPerRow: 3,
  cardStyle: 'standard',
  allowReviews: true,
  showSalesCounter: true,
  tipJarEnabled: false,
  tipPlacement: 'floating',
  showPoweredBy: true,
  adSettings: {
    header: true,
    sidebar: true,
    inGrid: true,
    inGridFrequency: 6
  },
  collections: []
};

export default function PublicAislePage() {
  const params = useParams();
  const username = params.username;
  
  const [creator, setCreator] = useState(null);
  const [products, setProducts] = useState([]);
  const [sortedProducts, setSortedProducts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAisleData() {
      try {
        setLoading(true);
        const response = await fetch(`/api/aisle/${username}`);
        const data = await response.json();
        
        if (data.success) {
          // Set creator data with default settings merged
          const creatorData = {
            ...data.creator,
            slug: data.creator.username,
            name: data.creator.displayName || data.creator.name || data.creator.username,
            avatarUrl: data.creator.avatar,
            bannerUrl: data.creator.banner || 'https://placehold.co/1200x400/1a1a2e/3b82f6?text=Creator+Banner',
            aisleSettings: { ...defaultSettings, ...(data.creator.aisleSettings || {}) }
          };
          
          setCreator(creatorData);
          setProducts(data.products || []);
          setCollections(data.collections || []);
          
          // Sort products by default sort
          const sortType = creatorData.aisleSettings?.defaultSort || 'newest';
          setSortedProducts(sortProducts(data.products || [], sortType));
        } else {
          setError(data.error || 'Failed to load aisle');
        }
      } catch (err) {
        console.error('Aisle fetch error:', err);
        setError('Failed to load aisle');
      } finally {
        setLoading(false);
      }
    }
    
    if (username) {
      fetchAisleData();
    }
  }, [username]);

  const sortProducts = (products, sortType) => {
    const sorted = [...products];
    switch (sortType) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      case 'best-selling':
        return sorted.sort((a, b) => (b.sales || b.salesCount || 0) - (a.sales || a.salesCount || 0));
      case 'trending':
        return sorted.sort((a, b) => (b.sales || b.salesCount || 0) - (a.sales || a.salesCount || 0));
      case 'price-low':
        return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price-high':
        return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      default:
        return sorted;
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: `${creator?.name} - MetaWork`,
        text: creator?.bio || 'Check out this creator on MetaWork!',
        url: url
      });
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading aisle...</span>
        </div>
      </div>
    );
  }

  if (error || !creator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Creator Not Found</h1>
          <p className="text-muted-foreground mb-6">{error || "This aisle doesn't exist or has been removed."}</p>
          <Button onClick={() => window.location.href = '/showroom'}>
            Back to Showroom
          </Button>
        </div>
      </div>
    );
  }

  const settings = creator.aisleSettings || defaultSettings;

  // Apply theme
  const themeClasses = {
    'dark-professional': 'bg-[#0f172a] text-white',
    'light-modern': 'bg-white text-gray-900',
    'bold-vibrant': 'bg-[#1a1a2e] text-white',
    'monochrome': 'bg-black text-white',
    'default': 'bg-background text-foreground'
  };

  const themeClass = themeClasses[settings.theme] || themeClasses['default'];

  return (
    <div className={`min-h-screen ${themeClass}`} style={{ '--accent-color': settings.accentColor }}>
      {/* Share Button - Fixed Top Right */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={handleShare}
          size="sm"
          variant="outline"
          className="gap-2 bg-background/80 backdrop-blur-sm"
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </div>

      {/* Header */}
      <AisleHeader 
        creator={creator} 
        settings={settings} 
      />

      {/* Tip Jar - Header Placement */}
      {settings.tipJarEnabled && (settings.tipPlacement === 'header' || settings.tipPlacement === 'both') && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <AisleTipJar 
            creator={creator}
            settings={settings}
            placement="header"
          />
        </div>
      )}

      {/* Ad Placement - Header */}
      {settings.adSettings?.header && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <AisleAdPlacement type="header" accentColor={settings.accentColor} />
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar Ads */}
          {settings.adSettings?.sidebar && (
            <div className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-4">
                <AisleAdPlacement type="sidebar" accentColor={settings.accentColor} />
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            {/* Collections */}
            {collections.length > 0 ? (
              collections.map((collection) => (
                <AisleCollectionGrid
                  key={collection.id}
                  collection={collection}
                  products={products.filter(p => collection.productIds?.includes(p.id))}
                  settings={settings}
                  accentColor={settings.accentColor}
                />
              ))
            ) : (
              /* All Products Grid */
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">
                    All Products 
                    <span className="text-muted-foreground text-lg ml-2">({products.length})</span>
                  </h2>
                  <select
                    className="px-3 py-2 rounded-md border bg-background text-foreground"
                    value={settings.defaultSort}
                    onChange={(e) => setSortedProducts(sortProducts(products, e.target.value))}
                  >
                    <option value="newest">Newest</option>
                    <option value="best-selling">Best Selling</option>
                    <option value="trending">Trending</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>

                {sortedProducts.length > 0 ? (
                  <div 
                    className="grid gap-6"
                    style={{ gridTemplateColumns: `repeat(${settings.productsPerRow || 3}, minmax(0, 1fr))` }}
                  >
                    {sortedProducts.map((product, index) => (
                      <React.Fragment key={product.id}>
                        <AisleProductCard
                          product={product}
                          cardStyle={settings.cardStyle}
                          accentColor={settings.accentColor}
                          showReviews={settings.allowReviews}
                          showSalesCounter={settings.showSalesCounter}
                        />
                        
                        {/* In-Grid Ad Placement */}
                        {settings.adSettings?.inGrid && 
                         (index + 1) % (settings.adSettings?.inGridFrequency || 6) === 0 && 
                         index < sortedProducts.length - 1 && (
                          <div className={`col-span-full`}>
                            <AisleAdPlacement type="in-grid" accentColor={settings.accentColor} />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  /* Empty State */
                  <div className="text-center py-20 border rounded-lg bg-muted/20">
                    <p className="text-xl text-muted-foreground">No products available yet.</p>
                    <p className="text-sm text-muted-foreground mt-2">Check back soon for new items!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tip Jar - Floating Placement */}
      {settings.tipJarEnabled && (settings.tipPlacement === 'floating' || settings.tipPlacement === 'both') && (
        <AisleTipJar 
          creator={creator}
          settings={settings}
          placement="floating"
        />
      )}

      {/* Footer */}
      <AisleFooter showPoweredBy={settings.showPoweredBy} />
    </div>
  );
}
