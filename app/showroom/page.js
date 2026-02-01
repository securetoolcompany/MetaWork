'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Grid3x3, Palette } from 'lucide-react';
import ShowroomNav from '@/components/showroom/ShowroomNav';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShowroomHero from '@/components/showroom/ShowroomHero';

const Tabs = dynamic(() => import('@/components/ui/tabs').then(mod => mod.Tabs), { ssr: false });
const TabsList = dynamic(() => import('@/components/ui/tabs').then(mod => mod.TabsList), { ssr: false });
const TabsTrigger = dynamic(() => import('@/components/ui/tabs').then(mod => mod.TabsTrigger), { ssr: false });

export default function ShowroomPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMode, setActiveMode] = useState('products');
  const [isMounted, setIsMounted] = useState(false);
  
  const [products, setProducts] = useState([]);
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    setIsMounted(true);
    
    async function fetchData() {
      try {
        setLoading(true);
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
          ) : (
            <div className="h-14" />
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {activeMode === 'products' && (
          <ShopByProduct 
            searchQuery={searchQuery} 
            products={products}
            loading={loading}
          />
        )}
        {activeMode === 'aisles' && (
          <ShopByAisle 
            searchQuery={searchQuery}
            creators={creators}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
