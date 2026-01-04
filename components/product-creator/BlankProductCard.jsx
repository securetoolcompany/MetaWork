import React from 'react';
import { Info, Paintbrush } from 'lucide-react';

export function BlankProductCard({ product, onSelect, onViewDetails }) {
  // Price Logic
  const rawPrice = product.retail_price 
    || product.variants?.[0]?.retail_price 
    || product.variants?.[0]?.price 
    || 0;

  const price = Number(rawPrice).toFixed(2);

  return (
    <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-900 overflow-hidden shadow-sm transition-all hover:border-slate-700">
      
      {/* 1. IMAGE AREA (Clean, no hover effects) */}
      <div className="relative aspect-square w-full bg-white p-4">
        <img 
          src={product.image || product.thumbnailUrl || product.thumbnail_url} 
          alt={product.name}
          className="h-full w-full object-contain"
        />
        
        {/* Badge (Top Left) */}
        <span className="absolute top-2 left-2 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900">
           {product.type || product.mainCategory || "Blank"}
        </span>
      </div>

      {/* 2. DETAILS & ACTIONS */}
      <div className="flex flex-col gap-3 p-4">
        
        {/* Title & Price */}
        <div>
          <h3 className="text-sm font-medium text-white line-clamp-1" title={product.name}>
              {product.name}
          </h3>
          <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-slate-400">
                  {product.variantCount || product.variant_count || 0} Options
              </span>
              <span className="font-bold text-blue-400">
                  from ${price}
              </span>
          </div>
        </div>

        {/* 3. BUTTONS ROW - Always Visible */}
        <div className="grid grid-cols-2 gap-2 mt-auto pt-2 border-t border-slate-800">
          
          {/* INFO BUTTON */}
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

          {/* CREATE BUTTON */}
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
