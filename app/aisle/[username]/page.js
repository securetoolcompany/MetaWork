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
  const username = params.username;
  
  const [creator, setCreator] = useState(null);
  const [products, setProducts] = useState([]);
  const [sortedProducts, setSortedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const res = await fetch(`/api/aisle/${username}`);
            if (!res.ok) throw new Error('Failed to load aisle');
            const data = await res.json();
            
            if (data.success) {
                setCreator(data.creator);
                setProducts(data.products || []);
                setSortedProducts(sortProducts(data.products || [], data.creator.aisleSettings?.defaultSort));
            }
        } catch (error) {
            console.error(error);
            // toast.error('Could not load aisle');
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

      <AisleHeader creator={creator} settings={settings} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          {adSettings.sidebar && (
            <div className="hidden lg:block w-64 flex-shrink-0 sticky top-4">
              <AisleAdPlacement type="sidebar" accentColor={settings.accentColor} />
            </div>
          )}

          <div className="flex-1">
             {products.length === 0 ? (
                <div className="text-center py-20 bg-muted/10 rounded-lg border-2 border-dashed border-muted">
                    <p className="text-xl opacity-70">No products available yet.</p>
                </div>
             ) : (
                <div className={`grid gap-6`} style={{ gridTemplateColumns: `repeat(${settings.productsPerRow || 4}, minmax(0, 1fr))` }}>
                  {sortedProducts.map((product) => (
                    <AisleProductCard key={product.id} product={product} cardStyle={settings.cardStyle} />
                  ))}
                </div>
             )}
          </div>
        </div>
      </div>
      <AisleFooter />
    </div>
  );
}
