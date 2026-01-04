import React, { useMemo } from 'react';
import { Info, Paintbrush, Layers } from 'lucide-react';

export function BlankProductCard({ product, onSelect, onViewDetails }) {
  
  // 1. DATA PROCESSING HELPER
  // We use useMemo so we don't recalculate this on every render
  const { priceGroups, colorCount, sizeRange } = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return { 
        priceGroups: [{ sizes: ['Standard'], price: product.retail_price || 0 }], 
        colorCount: 0, 
        sizeRange: 'N/A' 
      };
    }

    // A. Get Unique Colors
    const uniqueColors = new Set(product.variants.map(v => v.color).filter(Boolean));
    
    // B. Group Sizes by Price
    // Structure: { "12.95": ["S", "M", "L"], "14.50": ["2XL"] }
    const groups = {};
    const allSizes = new Set();

    product.variants.forEach(v => {
      if (!v.size) return;
      allSizes.add(v.size);
      
      const price = Number(v.retail_price || v.price || 0).toFixed(2);
      if (!groups[price]) {
        groups[price] = new Set();
      }
      groups[price].add(v.size);
    });

    // Convert to Array for rendering: [{ price: "12.95", sizes: "S, M, L" }]
    const priceGroupsArray = Object.entries(groups).map(([price, sizeSet]) => {
      // Sort sizes simply (or use a complex sorter if needed)
      const sortedSizes = Array.from(sizeSet).join(', '); 
      return { price, sizes: sortedSizes };
    }).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    // C. Size Range for Badge (e.g. "XS - 3XL")
    const sizesArr = Array.from(allSizes);
    const firstSize = sizesArr[0] || '';
    const lastSize = sizesArr.length > 1 ? sizesArr[sizesArr.length - 1] : '';
    const range = sizesArr.length > 1 ? `${firstSize} - ${lastSize}` : firstSize;

    return { 
      priceGroups: priceGroupsArray, 
      colorCount: uniqueColors.size,
      sizeRange: range
    };
  }, [product]);

  // Display price is the lowest price found
  const startingPrice = priceGroups.length > 0 ? priceGroups[0].price : '0.00';

  return (
    <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-900 overflow-hidden shadow-sm transition-all hover:border-slate-600 h-full">
      
      {/* --- IMAGE AREA --- */}
      <div className="relative aspect-square w-full bg-white p-4">
        <img 
          src={product.image || product.thumbnailUrl || product.thumbnail_url} 
          alt={product.name}
          className="h-full w-full object-contain"
        />
        
        {/* Category Badge */}
        <span className="absolute top-2 left-2 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm">
           {product.type || product.mainCategory || "Blank"}
        </span>

        {/* Color Count Badge */}
        {colorCount > 0 && (
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-slate-900/90 px-2 py-1 text-[10px] font-medium text-white shadow-sm backdrop-blur-sm">
             <Layers className="w-3 h-3" />
             {colorCount} Colors
          </span>
        )}
      </div>

      {/* --- DETAILS BODY --- */}
      <div className="flex flex-col gap-3 p-4 flex-1">
        
        {/* Header */}
        <div>
          <h3 className="text-sm font-bold text-white line-clamp-1" title={product.name}>
              {product.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Sizes: {sizeRange}
          </p>
        </div>

        {/* PRICE BREAKDOWN TABLE */}
        {/* We use 'flex-1' to push buttons to the bottom */}
        <div className="flex-1 bg-slate-950/50 rounded p-2 border border-slate-800/50 text-xs">
          <div className="space-y-1">
             {priceGroups.slice(0, 3).map((group, idx) => (
               <div key={idx} className="flex justify-between items-center">
                 <span className="text-slate-400 truncate max-w-[60%] font-mono" title={group.sizes}>
                   {group.sizes}
                 </span>
                 <span className="text-white font-medium">
                   ${group.price}
                 </span>
               </div>
             ))}
             {/* If more than 3 price groups, show "..." */}
             {priceGroups.length > 3 && (
               <div className="text-center text-[10px] text-slate-500 pt-1">
                 +{priceGroups.length - 3} more variations
               </div>
             )}
          </div>
        </div>

        {/* --- BUTTONS ROW --- */}
        <div className="grid grid-cols-2 gap-2 mt-auto pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onViewDetails) onViewDetails(product);
            }}
            className="flex items-center justify-center gap-2 rounded bg-slate-800 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
          >
            <Info className="h-3 w-3" />
            Info
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className="flex items-center justify-center gap-2 rounded bg-blue-600 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <Paintbrush className="h-3 w-3" />
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
