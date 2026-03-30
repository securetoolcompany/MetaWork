'use client';

import React from 'react';
import Link from 'next/link';
// Added missing imports for Layout Builder UI
import { Package, ShieldCheck, LayoutGrid } from 'lucide-react'; 
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button'; 
import AisleProductCard from './AisleProductCard';
import AisleIPAssetCard from './AisleIPAssetCard';

// Helper to safely extract IDs for comparison
const safeId = (item) => {
  if (!item) return '';
  const id = item.id || item._id;
  return String(id);
};

// Helper to safely render prices from MongoDB objects
const formatPrice = (price) => {
  if (typeof price === 'object' && price?.$numberDecimal) {
    return price.$numberDecimal;
  }
  return price || '0.00';
};

export default function AislePublicContent({ products = [], ipAssets = [], settings = {}, creator = {} }) {
  const accentColor = settings.accentColor || '#3b82f6';
  const productsPerRow = settings.productsPerRow || 3;
  
  // Ported logic from AislePreview: Use 'sections' from the Layout Builder
  const layoutSections = settings.sections || [];
  const useLayoutBuilder = layoutSections.length > 0;

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4'
  }[productsPerRow] || 'grid-cols-2 md:grid-cols-3';

  // --- FEATURED SPOTLIGHT DATA ---
  const spotlight = settings?.featuredSpotlight;
  const featuredItem = spotlight?.enabled ? (
    spotlight.type === 'product' 
      ? products.find(p => safeId(p) === spotlight.itemId?.toString())
      : ipAssets.find(a => safeId(a) === spotlight.itemId?.toString())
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
                <h2 className="text-slate-400 mb-8 line-clamp-3 text-lg">
                  {featuredItem.description}
                </h2>
                <Button 
                  asChild
                  size="lg" 
                  className="w-full md:w-fit font-bold px-8 py-6 text-lg text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: accentColor }}
                >
                  <Link href={spotlight.type === 'product' ? `/products/${safeId(featuredItem)}` : `/ip/${safeId(featuredItem)}`}>
                    View Featured Item
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DYNAMIC LAYOUT SECTIONS --- */}
      <div className="space-y-20 mt-12 pb-20">
        {useLayoutBuilder ? (
          layoutSections.filter(s => s.enabled !== false).map((section) => {
            let items = [];
            
            if (section.displayType === 'all-products') {
              items = products;
            } else if (section.displayType === 'all-ip-assets') {
              items = ipAssets;
            } else if (section.displayType === 'collection' && section.collectionId) {
              const targetId = String(section.collectionId);
              const col = settings.collections?.find(c => safeId(c) === targetId);
              
              if (col) {
                const stringIds = (col.itemIds || []).map(id => String(id));
                const allAvailableItems = [...products, ...ipAssets];
                items = allAvailableItems.filter(p => stringIds.includes(safeId(p)));
              }
            }

            if (items.length === 0) return null;

            return (
              <section key={section.id || Math.random()} className="space-y-6">
                <div className="border-l-4 pl-4" style={{ borderColor: accentColor }}>
                  <h2 className="text-2xl font-bold text-white uppercase tracking-wide">{section.title}</h2>
                </div>
                <div className={cn("grid gap-6", gridCols)}>
                  {items.map(item => (
                    item.licensingFee !== undefined ? (
                      <AisleIPAssetCard key={safeId(item)} asset={item} accentColor={accentColor} />
                    ) : (
                      <AisleProductCard key={safeId(item)} product={item} accentColor={accentColor} />
                    )
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          /* FALLBACK: If no sections defined, show everything */
          <div className="space-y-12">
             <div className="border-l-4 pl-4" style={{ borderColor: accentColor }}>
                <h2 className="text-2xl font-bold text-white">All Items</h2>
             </div>
             <div className={cn("grid gap-6", gridCols)}>
                {products.map(p => <AisleProductCard key={safeId(p)} product={p} accentColor={accentColor} />)}
                {ipAssets.map(a => <AisleIPAssetCard key={safeId(a)} asset={a} accentColor={accentColor} />)}
             </div>
          </div>
        )}

        {products.length === 0 && ipAssets.length === 0 && (
          <div className="text-center py-32 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
            <Package className="w-12 h-12 mx-auto mb-4 text-slate-700" />
            <h3 className="text-xl font-medium text-slate-400">No items found</h3>
            <p className="text-slate-500 text-sm mt-1">This creator hasn't listed any items yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}