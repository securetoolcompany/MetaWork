import React from 'react';
import { Info, Paintbrush } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function BlankProductCard({ product, onSelect, onViewDetails }) {
  
  // Calculate a "Starts From" price for the grid view
  const price = Number(
    product.retail_price || 
    product.price || 
    product.variants?.[0]?.retail_price || 
    0
  ).toFixed(2);

  // Check for All-Over Print to show a badge
  const isAOP = product.type?.toLowerCase().includes('all-over') || 
                product.technique?.toLowerCase().includes('all-over');

  return (
    <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-sm transition-all hover:border-blue-500/50 group h-full">
      
      {/* --- IMAGE AREA --- */}
      <div className="relative aspect-square bg-white p-4">
        <img 
          src={product.image || product.thumbnailUrl || product.thumbnail_url} 
          alt={product.name} 
          className="h-full w-full object-contain"
        />
        
        {/* Simple Badge on the Grid Card */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
           {isAOP && <Badge className="bg-purple-600 hover:bg-purple-700 text-[10px]">AOP</Badge>}
        </div>
      </div>

      {/* --- DETAILS AREA --- */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-bold text-white text-sm line-clamp-2" title={product.name}>
            {product.name}
        </h3>
        
        <p className="text-xs text-slate-400">
            From <span className="text-green-400 font-bold">${price}</span>
        </p>
        
        {/* --- ACTIONS --- */}
        <div className="grid grid-cols-2 gap-2 mt-auto pt-2">
            {/* Triggers the Mini-Dashboard Popup */}
            <button 
                onClick={(e) => { 
                    e.stopPropagation(); 
                    if (onViewDetails) onViewDetails(product); 
                }}
                className="bg-slate-800 text-slate-300 text-xs py-2 rounded hover:bg-slate-700 font-medium flex items-center justify-center gap-2"
            >
                <Info className="w-3 h-3" />
                Full Specs
            </button>
            
            {/* Selects immediately */}
            <button 
                onClick={() => onSelect(product)}
                className="bg-blue-600 text-white text-xs py-2 rounded hover:bg-blue-500 font-medium flex items-center justify-center gap-2"
            >
                <Paintbrush className="w-3 h-3" />
                Design
            </button>
        </div>
      </div>
    </div>
  );
}
