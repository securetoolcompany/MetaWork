'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { creatorProfiles, userProducts } from '@/lib/mock-data';
import AisleHeader from '@/components/aisle-public/AisleHeader';
import AisleCollectionGrid from '@/components/aisle-public/AisleCollectionGrid';
import AisleProductCard from '@/components/aisle-public/AisleProductCard';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import AisleTipJar from '@/components/aisle-public/AisleTipJar';
import AisleFooter from '@/components/aisle-public/AisleFooter';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import React from 'react';

export default function PublicAislePage() {
  const params = useParams();
  const username = params.username;
  
  const [creator, setCreator] = useState(null);
  const [products, setProducts] = useState([]);
  const [sortedProducts, setSortedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch creator data
    let creatorData = creatorProfiles.find(c => c.slug === username);
    
    // Check if there are saved settings in localStorage
    if (typeof window !== 'undefined') {
      const savedSettings = localStorage.getItem('aisleSettings');
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          // Merge saved settings with creator data
          if (parsed.slug === username) {
            creatorData = { ...creatorData, ...parsed };
          }
        } catch (e) {
          console.error('Failed to parse saved settings:', e);
        }
      }
    }
    
    if (creatorData) {
      setCreator(creatorData);
      
      // Fetch creator's products (filter by live and public)
      const creatorProducts = userProducts.filter(p => p.status === 'live' && p.isPublic);
      setProducts(creatorProducts);
      setSortedProducts(sortProducts(creatorProducts, creatorData.aisleSettings.defaultSort));
    }
    setLoading(false);
  }, [username]);

  const sortProducts = (products, sortType) => {
    const sorted = [...products];
    switch (sortType) {
      case 'newest':
        return sorted.reverse();
      case 'best-selling':
        return sorted.sort((a, b) => b.salesCount - a.salesCount);
      case 'trending':
        return sorted.sort((a, b) => b.salesCount - a.salesCount);
      case 'price-low':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-high':
        return sorted.sort((a, b) => b.price - a.price);
      default:
        return sorted;
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: `${creator.name} - MetaWork`,
        text: creator.bio,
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Creator Not Found</h1>
          <p className="text-muted-foreground">This aisle doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const settings = creator.aisleSettings;
  const collections = creator.collections || [];

  // Apply theme
  const themeClasses = {
    'dark-professional': 'bg-[#0f172a] text-white',
    'light-modern': 'bg-white text-gray-900',
    'bold-vibrant': 'bg-[#1a1a2e] text-white',
    'monochrome': 'bg-black text-white'
  };

  const themeClass = themeClasses[settings.theme] || themeClasses['dark-professional'];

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
      {settings.adSettings.header && (
        <div className="max-w-7xl mx-auto px-4 py-4">
          <AisleAdPlacement type="header" accentColor={settings.accentColor} />
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar Ads */}
          {settings.adSettings.sidebar && (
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
                  products={products.filter(p => collection.productIds.includes(p.id))}
                  settings={settings}
                  accentColor={settings.accentColor}
                />
              ))
            ) : (
              /* All Products Grid */
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">All Products</h2>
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

                <div className={`grid gap-6`} style={{ gridTemplateColumns: `repeat(${settings.productsPerRow}, minmax(0, 1fr))` }}>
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
                      {settings.adSettings.inGrid && 
                       (index + 1) % settings.adSettings.inGridFrequency === 0 && 
                       index < sortedProducts.length - 1 && (
                        <div className={`col-span-${settings.productsPerRow}`}>
                          <AisleAdPlacement type="in-grid" accentColor={settings.accentColor} />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {products.length === 0 && (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground">No products available yet.</p>
                <p className="text-sm text-muted-foreground mt-2">Check back soon for new items!</p>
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