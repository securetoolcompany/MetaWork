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

export default function PublicAislePage() {
  const params = useParams();
  // "username" here might be an actual username OR a wallet ID
  const username = params.username;
  
  const [creator, setCreator] = useState(null);
  const [products, setProducts] = useState([]);
  const [sortedProducts, setSortedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        try {
            // Fetch from REAL API
            const res = await fetch(`/api/aisle/${username}`);
            if (!res.ok) throw new Error('Failed to load aisle');
            const data = await res.json();
            
            if (data.success) {
                // FIX: Merge settings with proper defaults to show all features
                const mergedCreator = {
                    ...data.creator,
                    // Handle MongoDB field variations for images
                    banner: data.creator.banner || data.creator.bannerUrl || data.creator.headerImage,
                    avatar: data.creator.avatar || data.creator.avatarUrl || data.creator.profilePicture,
                    // Ensure aisleSettings has defaults for all features
                    aisleSettings: {
                        theme: 'dark-professional',
                        accentColor: '#3b82f6',
                        headerStyle: 'full-banner', // CRITICAL: Show full header with banner
                        tipJarEnabled: true,
                        showSalesCounter: true,
                        defaultSort: 'newest',
                        productsPerRow: 4,
                        cardStyle: 'modern',
                        allowReviews: true,
                        adSettings: { 
                            header: false, 
                            sidebar: true,
                            footer: false 
                        },
                        ...data.creator.aisleSettings // Override with actual DB values
                    },
                    // Ensure collections exist
                    collections: data.creator.collections || []
                };

                setCreator(mergedCreator);
                
                // Filter for live/public products (handle both 'live' and 'active' status)
                const liveProducts = (data.products || []).filter(p => 
                    (p.status === 'live' || p.status === 'active') && p.isPublic !== false
                );
                setProducts(liveProducts);
                
                // Initial sort
                const defaultSort = mergedCreator.aisleSettings?.defaultSort || 'newest';
                setSortedProducts(sortProducts(liveProducts, defaultSort));
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to load aisle');
        } finally {
            setLoading(false);
        }
    };
    
    if (username) fetchData();
  }, [username]);

  const sortProducts = (products, sortType) => {
    const sorted = [...products];
    switch (sortType) {
      case 'newest': return sorted.reverse();
      case 'best-selling': return sorted.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
      case 'price-low': return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price-high': return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      default: return sorted;
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: `${creator.name} - MetaWork`, url });
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Creator Not Found</h1>
          <p className="text-muted-foreground">This aisle doesn't exist.</p>
        </div>
      </div>
    );
  }

  const settings = creator.aisleSettings || {};
  const collections = creator.collections || [];

  const themeClasses = {
    'dark-professional': 'bg-[#0f172a] text-white',
    'light-modern': 'bg-white text-gray-900',
    'bold-vibrant': 'bg-[#1a1a2e] text-white',
    'monochrome': 'bg-black text-white'
  };
  const themeClass = themeClasses[settings.theme] || themeClasses['dark-professional'];
  const adSettings = settings.adSettings || {};
  return (
    <div className={`min-h-screen ${themeClass}`} style={{ '--accent-color': settings.accentColor }}>
      {/* Share Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button onClick={handleShare} size="sm" variant="outline" className="gap-2 bg-background/80 backdrop-blur-sm text-foreground">
          <Share2 className="w-4 h-4" /> Share
        </Button>
      </div>

      {/* Header - will show full banner with profile pic if headerStyle is 'full-banner' */}
      <AisleHeader creator={creator} settings={settings} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar with Ads and Tip Jar */}
          {adSettings.sidebar && (
            <div className="hidden lg:block w-64 flex-shrink-0 space-y-6">
              <div className="sticky top-4 space-y-6">
                <AisleAdPlacement type="sidebar" accentColor={settings.accentColor} />
                
                {/* TIP JAR - Now rendered in sidebar */}
                {settings.tipJarEnabled && (
                  <AisleTipJar 
                    creator={creator} 
                    accentColor={settings.accentColor}
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex-1">
             {/* Render Collections */}
             {collections.length > 0 ? (
                collections.map((collection) => {
                  // FIX: Handle both MongoDB _id and regular id
                  const collectionProducts = products.filter(p => 
                    collection.productIds?.includes(p.id) || 
                    collection.productIds?.includes(p._id?.toString())
                  );
                  
                  // Only render collection if it has products
                  if (collectionProducts.length === 0) return null;

                  return (
                    <AisleCollectionGrid
                      key={collection.id || collection._id}
                      collection={collection}
                      products={collectionProducts}
                      settings={settings}
                      accentColor={settings.accentColor}
                    />
                  );
                })
             ) : (
                /* Fallback: Render All Products */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">All Products</h2>
                  </div>
                  {products.length === 0 ? (
                      <div className="text-center py-20 bg-white/5 rounded-lg border-2 border-dashed border-white/10">
                          <p className="text-xl opacity-70">No products available yet.</p>
                      </div>
                  ) : (
                      <div className={`grid gap-6`} style={{ gridTemplateColumns: `repeat(${settings.productsPerRow || 4}, minmax(0, 1fr))` }}>
                        {sortedProducts.map((product) => (
                          <AisleProductCard 
                             key={product.id || product._id} 
                             product={product} 
                             cardStyle={settings.cardStyle}
                             accentColor={settings.accentColor}
                             showReviews={settings.allowReviews}
                             showSalesCounter={settings.showSalesCounter}
                          />
                        ))}
                      </div>
                  )}
                </div>
             )}

             {/* Inline Tip Jar - for when sidebar is disabled */}
             {settings.tipJarEnabled && !adSettings.sidebar && (
               <div className="mt-12">
                 <AisleTipJar 
                   creator={creator} 
                   accentColor={settings.accentColor}
                 />
               </div>
             )}
          </div>
        </div>
      </div>

      <AisleFooter />
    </div>
  );
}
