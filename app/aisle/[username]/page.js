'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AisleHeader from '@/components/aisle-public/AisleHeader';
import AisleCollectionGrid from '@/components/aisle-public/AisleCollectionGrid';
import AisleProductCard from '@/components/aisle-public/AisleProductCard';
import AisleIPAssetsSection from '@/components/aisle-public/AisleIPAssetsSection'; // NEW
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import AisleTipJar from '@/components/aisle-public/AisleTipJar';
import AisleFooter from '@/components/aisle-public/AisleFooter';
import { Share2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import React from 'react';

export default function PublicAislePage() {
  const params = useParams();
  const username = params.username;
  
  const [creator, setCreator] = useState(null);
  const [products, setProducts] = useState([]);
  const [ipAssets, setIpAssets] = useState([]); // NEW
  const [sortedProducts, setSortedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/aisle/${username}`);
        if (!res.ok) throw new Error('Failed to load aisle');
        const data = await res.json();
        
        if (data.success) {
          const mergedCreator = {
            ...data.creator,
            banner: data.creator.banner || data.creator.bannerUrl || data.creator.headerImage,
            avatar: data.creator.avatar || data.creator.avatarUrl || data.creator.profilePicture,
            aisleSettings: {
              theme: 'dark-professional',
              accentColor: '#3b82f6',
              headerStyle: 'full-banner',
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
              ...data.creator.aisleSettings
            },
            collections: data.creator.collections || []
          };
          
          setCreator(mergedCreator);
          
          const liveProducts = (data.products || [])
            .filter(p => (p.status === 'live' || p.status === 'active') && p.isPublic !== false)
            .map(p => ({
              ...p,
              name: p.name || p.title || p.productName || 'Untitled Product'
            }));
          
          setProducts(liveProducts);
          setIpAssets(data.ipAssets || []); // NEW
          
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
      case 'newest':
        return sorted.reverse();
      case 'best-selling':
        return sorted.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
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
      navigator.share({ title: `${creator.name} - MetaWork`, url });
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Creator Not Found</h1>
          <p className="text-gray-400">This aisle doesn't exist.</p>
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
    <div className={`min-h-screen ${themeClass}`}>
      {/* Share Button */}
      <Button
        onClick={handleShare}
        className="fixed top-20 right-4 z-50 gap-2"
        style={{ backgroundColor: settings.accentColor }}
      >
        <Share2 className="w-4 h-4" />
        Share
      </Button>

      {/* Header */}
      <AisleHeader creator={creator} settings={settings} />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar with Tip Jar */}
          {adSettings.sidebar && (
            <aside className="hidden lg:block w-80 flex-shrink-0 space-y-6">
              {settings.tipJarEnabled && (
                <AisleTipJar creator={creator} accentColor={settings.accentColor} />
              )}
              <AisleAdPlacement type="sidebar" />
            </aside>
          )}

          {/* Main Column */}
          <div className="flex-1">
            {/* IP Assets Section - SHOWS FIRST */}
            <AisleIPAssetsSection
              ipAssets={ipAssets}
              accentColor={settings.accentColor}
              productsPerRow={settings.productsPerRow}
            />

            {/* Product Collections */}
            {collections.length > 0 ? (
              collections.map((collection) => {
                const collectionProducts = products.filter(p =>
                  collection.productIds?.includes(p.id) ||
                  collection.productIds?.includes(p._id?.toString())
                );
                
                if (collectionProducts.length === 0) return null;
                
                return (
                  <AisleCollectionGrid
                    key={collection.id}
                    collection={collection}
                    products={collectionProducts}
                    settings={settings}
                  />
                );
              })
            ) : (
              /* Fallback: All Products */
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-6">All Products</h2>
                {products.length === 0 ? (
                  <p className="text-gray-400 text-center py-12">
                    No products available yet.
                  </p>
                ) : (
                  <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${settings.productsPerRow || 4} gap-6`}>
                    {sortedProducts.map((product) => (
                      <AisleProductCard
                        key={product._id}
                        product={product}
                        settings={settings}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Inline Tip Jar when sidebar disabled */}
            {settings.tipJarEnabled && !adSettings.sidebar && (
              <AisleTipJar creator={creator} accentColor={settings.accentColor} />
            )}
          </div>
        </div>
      </div>

      <AisleFooter creator={creator} />
    </div>
  );
}
