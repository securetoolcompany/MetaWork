'use client';

import React from 'react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button'; 
import { Package, ShieldCheck, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import AisleProductCard from './AisleProductCard';
import AisleIPAssetCard from './AisleIPAssetCard';

export default function AislePublicContent({ products = [], ipAssets = [], settings = {}, creator = {} }) {
  const accentColor = settings.accentColor || '#3b82f6';
  const productsPerRow = settings.productsPerRow || 3;
  
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4'
  }[productsPerRow] || 'grid-cols-2 md:grid-cols-3';

  // --- DATA LOOKUP FOR SPOTLIGHT ---
  const spotlight = settings?.featuredSpotlight || settings?.aisleSettings?.featuredSpotlight;
  
  const featuredItem = spotlight?.enabled ? (
    spotlight.type === 'product' 
      ? products.find(p => (p.id?.toString() || p._id?.toString()) === spotlight.itemId?.toString())
      : ipAssets.find(a => (a.id?.toString() || a._id?.toString()) === spotlight.itemId?.toString())
  ) : null;

  return (
    <div className="mt-8">
      {/* --- FEATURED SPOTLIGHT SECTION --- */}
      {featuredItem && (
        <div className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <div className="h-px flex-1 bg-slate-800"></div>
            <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">Featured Spotlight</span>
            <div className="h-px flex-1 bg-slate-800"></div>
          </div>
          
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 group">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="aspect-square md:aspect-video relative overflow-hidden">
                <img 
                  src={featuredItem.mockupUrl || featuredItem.imageUrl || featuredItem.thumbnailUrl || '/placeholder.png'} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                  alt="Featured"
                />
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <Badge className="w-fit mb-4" style={{ backgroundColor: accentColor }}>
                  {spotlight.type === 'product' ? 'FEATURED PRODUCT' : 'FEATURED IP'}
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  {featuredItem.title || featuredItem.name}
                </h2>
                <p className="text-slate-400 mb-8 line-clamp-3 text-lg">
                  {featuredItem.description}
                </p>
                <Button 
                  asChild
                  size="lg" 
                  className="w-full md:w-fit font-bold px-8 py-6 text-lg text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: accentColor }}
                >
                  <Link 
                    href={spotlight.type === 'product' 
                      ? `/products/${featuredItem.id || featuredItem._id}` 
                      : `/ip/${featuredItem.id || featuredItem._id}`
                    }
                  >
                    View Featured Item
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="w-full">
        <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
          <TabsList className="bg-transparent gap-8 h-auto p-0">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 text-slate-400 data-[state=active]:text-white font-semibold transition-none border-primary"
              style={{ '--primary': accentColor }}
            >
              <LayoutGrid className="w-4 h-4 mr-2" />
              All Items
            </TabsTrigger>
            
            <TabsTrigger 
              value="products" 
              className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 text-slate-400 data-[state=active]:text-white font-semibold transition-none border-primary"
              style={{ '--primary': accentColor }}
            >
              <Package className="w-4 h-4 mr-2" />
              Products ({products.length})
            </TabsTrigger>

            <TabsTrigger 
              value="ip" 
              className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-4 text-slate-400 data-[state=active]:text-white font-semibold transition-none border-primary"
              style={{ '--primary': accentColor }}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              IP Assets ({ipAssets.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* --- ALL ITEMS TAB --- */}
        <TabsContent value="all" className="mt-0 outline-none">
          {/* Collections Logic */}
          {(settings.collections || []).length > 0 && (
            <div className="space-y-12 mb-12">
              {settings.collections.map((col) => {
                const collectionProducts = products.filter(p => {
                  const pId = (p.id || p._id)?.toString();
                  return col.itemIds?.some(id => id.toString() === pId);
                });
                
                if (collectionProducts.length === 0) return null;

                return (
                  <div key={col.id || col._id} className="space-y-6">
                    <div className="border-l-4 border-primary pl-4" style={{ borderColor: accentColor }}>
                      <h2 className="text-2xl font-bold text-white">{col.name}</h2>
                      {col.description && <p className="text-slate-400 text-sm">{col.description}</p>}
                    </div>
                    <div className={cn("grid gap-6", gridCols)}>
                      {/* FIX: Map over collectionProducts specifically */}
                      {collectionProducts.map((item) => (
                        <AisleProductCard 
                          key={item.id || item._id} 
                          product={item} 
                          accentColor={accentColor} 
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Standard Grid for Mixed Content */}
          <div className="border-t border-slate-800 pt-8 mt-8">
            <h3 className="text-lg font-semibold text-slate-400 mb-6 px-2">All Assets</h3>
            <div className={cn("grid gap-6", gridCols)}>
              {products.map((item) => (
                <AisleProductCard key={item.id || item._id} product={item} accentColor={accentColor} />
              ))}
              {ipAssets.map((item) => (
                <AisleIPAssetCard key={item.id || item._id} item={item} accentColor={accentColor} />
              ))}
            </div>
          </div>
          
          {products.length === 0 && ipAssets.length === 0 && <EmptyState />}
        </TabsContent>

        {/* --- PRODUCTS TAB --- */}
        <TabsContent value="products" className="mt-0 outline-none">
          <div className={cn("grid gap-6", gridCols)}>
            {products.map((item) => (
              <AisleProductCard key={item.id || item._id} product={item} accentColor={accentColor} />
            ))}
          </div>
        </TabsContent>

        {/* --- IP ASSETS TAB --- */}
        <TabsContent value="ip" className="mt-0 outline-none">
          <div className={cn("grid gap-6", gridCols)}>
            {ipAssets.map((item) => (
              <AisleIPAssetCard key={item.id || item._id} item={item} accentColor={accentColor} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-32 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
      <Package className="w-12 h-12 mx-auto mb-4 text-slate-700" />
      <h3 className="text-xl font-medium text-slate-400">No items found</h3>
      <p className="text-slate-500 text-sm mt-1">This creator hasn't listed any items yet.</p>
    </div>
  );
}