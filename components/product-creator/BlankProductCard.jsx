import React from 'react';

export function BlankProductCard({ product, onSelect }) {
  // PRICE LOGIC:
  // 1. Check root retail_price
  // 2. Check first variant retail_price
  // 3. Fallback to just 'price' (sometimes used in raw catalog data)
  const rawPrice = product.retail_price 
    || product.variants?.[0]?.retail_price 
    || product.variants?.[0]?.price 
    || 0;

  // Format price ensures we don't get NaN if data is missing
  const price = Number(rawPrice).toFixed(2);

  return (
    <div 
      className="group relative flex flex-col rounded-lg border border-slate-800 bg-slate-900 overflow-hidden cursor-pointer transition-all hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/20"
      onClick={() => onSelect(product)}
    >
      
      {/* IMAGE AREA */}
      <div className="relative aspect-square w-full bg-white">
        
        {/* PRODUCT IMAGE */}
        <img 
          src={product.image || product.thumbnail_url} 
          alt={product.name}
          className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105"
        />

        {/* HOVER OVERLAY - THE "DIMMER" */}
        <div className="absolute inset-0 z-10 flex flex-col gap-2 items-center justify-center bg-slate-900/80 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
            <button className="rounded-full bg-blue-600 px-6 py-2 text-sm font-bold text-white shadow-lg transition-colors hover:bg-blue-500">
              Start Designing
            </button>
        </div>
        
        {/* BADGE (Top Left) */}
        <span className="absolute top-2 left-2 z-20 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900">
           {product.type || "Blank"}
        </span>
      </div>

      {/* DETAILS FOOTER */}
      <div className="flex flex-col gap-1 p-4">
        <h3 className="text-sm font-medium text-white line-clamp-1" title={product.name}>
            {product.name}
        </h3>
        <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
                {product.variant_count ? `${product.variant_count} Options` : 'In Stock'}
            </span>
            <span className="font-bold text-blue-400">
                ${price}
            </span>
        </div>
      </div>
    </div>
  );
}
