'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Grid3x3, Palette } from 'lucide-react';
import ShowroomNav from '@/components/showroom/ShowroomNav';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShowroomHero from '@/components/showroom/ShowroomHero';

export default function ShowroomPage() {
  const [activeMode, setActiveMode] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [allData, setAllData] = useState({ creators: [], products: [] });
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  // Initial fetch (no search)
  useEffect(() => {
    fetchShowroom();
  }, []);

  // Fetch showroom data
  const fetchShowroom = useCallback(async (searchTerm = '') => {
    try {
      if (searchTerm) {
        setIsSearching(true);
      } else {
        setLoading(true);
      }
      
      const url = searchTerm 
        ? `/api/showroom?search=${encodeURIComponent(searchTerm)}`
        : '/api/showroom';
      
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.success) {
        setAllData({
          creators: data.creators || [],
          products: data.products || [],
          stats: data.stats
        });
      }
    } catch (error) {
      console.error('Showroom fetch error:', error);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  }, []);

  // Server-side search trigger
  const handleServerSearch = useCallback(() => {
    if (searchQuery.trim()) {
      fetchShowroom(searchQuery.trim());
    }
  }, [searchQuery, fetchShowroom]);

  // CLIENT-SIDE filtering (instant)
  const filteredCreators = useMemo(() => {
    if (!searchQuery.trim()) return allData.creators;
    
    const term = searchQuery.toLowerCase();
    return allData.creators.filter(c => 
      (c.username?.toLowerCase() || '').includes(term) ||
      (c.name?.toLowerCase() || '').includes(term) ||
      (c.displayName?.toLowerCase() || '').includes(term) ||
      (c.bio?.toLowerCase() || '').includes(term)
    );
  }, [allData.creators, searchQuery]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return allData.products;
    
    const term = searchQuery.toLowerCase();
    return allData.products.filter(p =>
      (p.name?.toLowerCase() || '').includes(term) ||
      (p.title?.toLowerCase() || '').includes(term) ||
      (p.description?.toLowerCase() || '').includes(term) ||
      (p.tags?.some(t => t.toLowerCase().includes(term))) ||
      (p.categories?.some(c => c.toLowerCase().includes(term)))
    );
  }, [allData.products, searchQuery]);

  // Stats for hero
  const stats = useMemo(() => ({
    totalCreators: filteredCreators.length,
    totalProducts: filteredProducts.length,
    totalSales: filteredProducts.reduce((sum, p) => sum + (p.sales || p.salesCount || 0), 0)
  }), [filteredCreators, filteredProducts]);

  return (
    <div className="min-h-screen bg-background">
      <ShowroomNav />
      <ShowroomHero 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery}
        onServerSearch={handleServerSearch}
        isSearching={isSearching}
        stats={stats}
      />

      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs value={activeMode} onValueChange={setActiveMode} className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-14">
              <TabsTrigger value="products" className="text-base gap-2">
                <Grid3x3 className="w-4 h-4" />
                Shop by Product
              </TabsTrigger>
              <TabsTrigger value="aisles" className="text-base gap-2">
                <Palette className="w-4 h-4" />
                Shop by Aisle
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {activeMode === 'products' ? (
          <ShopByProduct 
            searchQuery={searchQuery} 
            products={filteredProducts}
            loading={loading}
          />
        ) : (
          <ShopByAisle 
            searchQuery={searchQuery}
            creators={filteredCreators}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
