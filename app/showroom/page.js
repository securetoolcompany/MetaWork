'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Grid3x3, Palette, Sparkles } from 'lucide-react';
import ShowroomNav from '@/components/showroom/ShowroomNav';
import ShowroomHero from '@/components/showroom/ShowroomHero';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';

const Tabs = dynamic(() => import('@/components/ui/tabs').then(mod => mod.Tabs), { ssr: false });
const TabsList = dynamic(() => import('@/components/ui/tabs').then(mod => mod.TabsList), { ssr: false });
const TabsTrigger = dynamic(() => import('@/components/ui/tabs').then(mod => mod.TabsTrigger), { ssr: false });

export default function ShowroomPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMode, setActiveMode] = useState('products');
  const [isMounted, setIsMounted] = useState(false);
  
  const [products, setProducts] = useState([]);
  const [creators, setCreators] = useState([]); // This populates the "Aisles"
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalCreators: 0, totalProducts: 0, totalSales: 0 });

  useEffect(() => {
    setIsMounted(true);
    
    async function fetchData() {
      try {
        setLoading(true);
        // Ensure this endpoint is returning the products array correctly
        const response = await fetch('/api/showroom');
        const data = await response.json();
        
        if (data.success) {
          setProducts(data.products || []);
          setCreators(data.creators || []);
          setStats({
            totalCreators: data.creators?.length || 0,
            totalProducts: data.products?.length || 0,
            totalSales: data.products?.reduce((sum, p) => sum + (p.salesCount || 0), 0) || 0
          });
        }
      } catch (error) {
        console.error('Error fetching showroom data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <ShowroomNav />
      <ShowroomHero 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery}
        stats={stats}
      />
      
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4">
          {isMounted ? (
            <Tabs value={activeMode} onValueChange={setActiveMode} className="w-full">
              <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-3 h-14">
                <TabsTrigger value="products" className="text-base gap-2">
                  <Grid3x3 className="w-4 h-4" />
                  Shop by Product
                </TabsTrigger>
                <TabsTrigger value="aisles" className="text-base gap-2">
                  <Palette className="w-4 h-4" />
                  Shop by Aisle
                </TabsTrigger>
                <TabsTrigger value="ipassets" className="text-base gap-2">
                  <Sparkles className="w-4 h-4" />
                  Browse IP Assets
                </TabsTrigger>
              </TabsList>
            </Tabs>
          ) : (
            <div className="h-14" />
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Tab 1: Products (The original working grid) */}
        {activeMode === 'products' && (
          <ShopByProduct 
            searchQuery={searchQuery} 
            products={products}
            loading={loading}
          />
        )}
        
        {/* Tab 2: Aisles (The robust new version) */}
        {activeMode === 'aisles' && (
          <ShopByAisle 
            searchQuery={searchQuery}
            creators={creators}
            loading={loading}
          />
        )}

        {/* Tab 3: IP Assets (Restored) */}
        {activeMode === 'ipassets' && (
          <ShopByIP 
            searchQuery={searchQuery}
            products={products} // Restoring product data flow to this tab
          />
        )}
      </div>
    </div>
  );
}