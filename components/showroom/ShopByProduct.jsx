'use client';

import { useProductDialog } from '@/app/providers/ProductDialogProvider';

export default function ShopByProduct({ items }) {
  const { openProduct } = useProductDialog();
  
  // Filter out products that don't have a valid image source
  const visibleItems = items?.filter(product => product.isVisible === true) || [];

  if (!visibleItems.length) {
    return (
      <div className="flex justify-center py-20 text-gray-500 italic">
        No products currently available.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {visibleItems.map((product) => (
        <div 
          key={product.id || product._id} 
onClick={() => openProduct(product.id || product._id?.toString())}
          className="bg-[#111] rounded-2xl overflow-hidden border border-white/5 flex flex-col h-full hover:border-emerald-500/30 transition-all cursor-pointer"
        >
          <div className="aspect-[4/5] bg-gray-900 relative">
            <img 
              // Priority: Primary Thumbnail > First Mockup in Array > Legacy Image
              src={product.thumbnailUrl || product.mockupImages?.[0] || product.imageUrl} 
              alt={product.title || product.name}
              className="w-full h-full object-cover"
              // Fail-safe: Hide the image if it still 404s after the initial filter
              onError={(e) => { e.target.style.opacity = '0'; }}
            />

            {product.compareAtPrice > product.price && (
              <div className="absolute top-4 right-4 bg-emerald-500 text-black text-[10px] font-bold px-2 py-1 rounded">
                SPECIAL OFFER
              </div>
            )}
          </div>
          
          <div className="p-6 flex flex-col flex-grow bg-gradient-to-b from-[#111] to-black">
            <h3 className="text-xl font-bold text-white mb-2">{product.title || product.name}</h3>
            <p className="text-gray-400 text-sm line-clamp-2 mb-4">
              {product.description || "Premium quality MetaWork gear."}
            </p>
            
            <div className="mt-auto flex justify-between items-center pt-4 border-t border-white/5">
              <span className="text-2xl font-black text-emerald-400">${product.price}</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">
                {product.catalogProductName?.split('|')[0] || 'Apparel'}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}