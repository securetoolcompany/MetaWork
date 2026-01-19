'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Grid3x3, Palette } from 'lucide-react';
import ShowroomNav from '@/components/showroom/ShowroomNav';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShowroomHero from '@/components/showroom/ShowroomHero';

// Import Tabs dynamically to avoid hydration mismatch
const Tabs = dynamic(
  () => import('@/components/ui/tabs').then(mod => mod.Tabs),
  { ssr: false }
);
const TabsList = dynamic(
  () => import('@/components/ui/tabs').then(mod => mod.TabsList),
  { ssr: false }
);
const TabsTrigger = dynamic(
  () => import('@/components/ui/tabs').then(mod => mod.TabsTrigger),
  { ssr: false }
);

export default function ShowroomPage() {
  const [activeMode, setActiveMode] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  // Ensure client-only rendering
  useState(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <ShowroomNav />
      <ShowroomHero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      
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
        {activeMode === 'products' ? (
          <ShopByProduct searchQuery={searchQuery} />
        ) : (
          <ShopByAisle searchQuery={searchQuery} />
        )}
      </div>
    </div>
  );
}