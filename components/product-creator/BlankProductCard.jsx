import React, { useMemo } from 'react';
import { Info, Paintbrush, Layers, Ruler, Tag, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function BlankProductCard({ product, onSelect, onViewDetails }) {
  
  // --- 1. DATA ANALYSIS HELPER ---
  const { 
    priceGroups, 
    colors, 
    sizeRange, 
    isAOP, 
    isOutOfStock, 
    technique 
  } = useMemo(() => {
    // defaults
    const safeVariants = product.variants || [];
    
    // A. Detect All-Over Print / Technique
    // Printful API usually returns 'technique' or we check categories/type
    const isAllOver = 
        product.type?.toLowerCase().includes('all-over') || 
        product.technique?.toLowerCase().includes('all-over') ||
        product.name?.toLowerCase().includes('all-over');

    // B. Analyze Variants (Colors & Sizes)
    const uniqueColors = new Map(); // Use Map to store color_code by name
    const allSizes = new Set();
    const pricesBySize = {};
    let outOfStockCount = 0;

    safeVariants.forEach(v => {
      // Colors
      if (v.color) {
        // Printful often provides a hex code in 'color_code'
        uniqueColors.set(v.color, v.color_code || '#cccccc'); 
      }

      // Sizes
      if (v.size) {
        allSizes.add(v.size);
      }

      // Stock
      if (!v.in_stock) outOfStockCount++;

      // Price Grouping
      const p = Number(v.retail_price || v.price || 0).toFixed(2);
      if (!pricesBySize[p]) pricesBySize[p] = new Set();
      pricesBySize[p].add(v.size);
    });

    // C. Format Data for Render
    const colorList = Array.from(uniqueColors.entries()).map(([name, hex]) => ({ name, hex }));
    
    // Sort sizes (Custom sort logic is usually needed for XS, S, M, L... but basic works for now)
    const sortedSizes = Array.from(allSizes);
    const sizeDisplay = sortedSizes.length > 0 
      ? `${sortedSizes[0]} - ${sortedSizes[sortedSizes.length - 1]}` 
      : 'One Size';

    // Group Prices
    const formattedPrices = Object.entries(pricesBySize).map(([price, sizes]) => ({
      price,
      sizes: Array.from(sizes).join(', ')
    })).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    return {
      priceGroups: formattedPrices,
      colors: colorList,
      sizeRange: sizeDisplay,
      isAOP: isAllOver,
      isOutOfStock: outOfStockCount === safeVariants.length && safeVariants.length > 0,
      technique: product.technique || (isAllOver ? 'Sublimation' : 'DTG')
    };
  }, [product]);

  return (
    <div className="flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden shadow-sm hover:border-blue-500/50 hover:shadow-md transition-all group">
      
      {/* --- HEADER: Image & Badges --- */}
      <div className="relative aspect-[4/3] w-full bg-white p-4">
        <img 
          src={product.image || product.thumbnailUrl || product.thumbnail_url} 
          alt={product.name}
          className={`h-full w-full object-contain transition-opacity ${isOutOfStock ? 'opacity-50 grayscale' : ''}`}
        />

        {/* Status Badges (Top Left) */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
            {isAOP && (
                <Badge className="bg-purple-600 hover:bg-purple-700 text-[10px] px-2 py-0.5">
                    All-Over Print
                </Badge>
            )}
            {technique && !isAOP && (
                <Badge variant="secondary" className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5">
                    {technique}
                </Badge>
            )}
        </div>

        {/* Stock Overlay */}
        {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px]">
                <Badge variant="destructive" className="text-sm px-3 py-1">
                    Out of Stock
                </Badge>
            </div>
        )}
      </div>

      {/* --- BODY: The "Report" --- */}
      <div className="flex flex-col flex-1 p-4 gap-4">
        
        {/* Title */}
        <div>
            <h3 className="font-bold text-white leading-tight line-clamp-2" title={product.name}>
                {product.name}
            </h3>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs text-slate-400">
            
            {/* 1. Size Range */}
            <div className="flex flex-col gap-1">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                    <Ruler className="w-3 h-3" /> Size Range
                </span>
                <span>{sizeRange}</span>
            </div>

            {/* 2. Available Colors */}
            <div className="flex flex-col gap-1">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                    <Layers className="w-3 h-3" /> {colors.length} Colors
                </span>
                <div className="flex flex-wrap gap-1">
                    {colors.slice(0, 5).map((c, i) => (
                        <div 
                            key={i} 
                            className="w-3 h-3 rounded-full border border-slate-600 shadow-sm"
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                        />
                    ))}
                    {colors.length > 5 && (
                        <span className="text-[9px] leading-3 text-slate-500">+{colors.length - 5}</span>
                    )}
                </div>
            </div>
        </div>

        {/* Cost Analysis (Mini Table) */}
        <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-2 font-medium text-slate-300 text-xs">
                <Tag className="w-3 h-3" /> Base Cost Analysis
            </div>
            <div className="w-full text-xs rounded border border-slate-800 bg-slate-950 overflow-hidden">
                {priceGroups.length === 0 ? (
                    <div className="p-2 text-slate-500 italic">No pricing data</div>
                ) : (
                    priceGroups.slice(0, 3).map((pg, idx) => (
                        <div 
                            key={idx} 
                            className="flex justify-between items-center px-3 py-1.5 border-b border-slate-800/50 last:border-0 hover:bg-slate-900/50"
                        >
                            <span className="text-slate-400 truncate max-w-[120px]" title={pg.sizes}>
                                {pg.sizes}
                            </span>
                            <span className="text-green-400 font-mono font-medium">
                                ${pg.price}
                            </span>
                        </div>
                    ))
                )}
                {priceGroups.length > 3 && (
                    <div className="px-3 py-1 text-[10px] text-center text-slate-500 bg-slate-900/30">
                        and {priceGroups.length - 3} more variations
                    </div>
                )}
            </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 mt-auto pt-2 border-t border-slate-800">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    if(onViewDetails) onViewDetails(product);
                }}
                className="flex items-center justify-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
                <Info className="w-3.5 h-3.5" />
                Full Specs
            </button>
            
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    if (!isOutOfStock) onSelect(product);
                }}
                disabled={isOutOfStock}
                className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-white transition-all
                    ${isOutOfStock 
                        ? 'bg-slate-700 cursor-not-allowed opacity-50' 
                        : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/20'
                    }`}
            >
                <Paintbrush className="w-3.5 h-3.5" />
                Design
            </button>
        </div>

      </div>
    </div>
  );
}
