import React from 'react';
import Link from 'next/link';

export default function ShopByIP({ items }) {
  if (!items?.length) return <p className="text-center text-gray-500">No IP assets found.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {items.map((asset) => {
        // Find the creator from the stakeholders array provided in your schema
        const creator = asset.stakeholders?.find(s => s.role === 'creator') || asset.stakeholders?.[0];

        // Use MongoDB _id or custom id field
        const assetId = asset._id || asset.id;

        return (
          <Link 
  key={asset.id} 
  href={`/showroom/ip/${assetId}`}  // <-- Changed from /vault/ to /ip/
  className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-emerald-500 transition-all cursor-pointer group"
>

            <div className="aspect-square relative">
              <img 
                src={asset.imageUrl} 
                alt={asset.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded text-xs uppercase tracking-widest text-emerald-400">
                {asset.licensingTerms || 'Standard'}
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-bold text-lg truncate group-hover:text-emerald-400 transition-colors">{asset.name}</h3>
              <p className="text-gray-400 text-sm mb-4 line-clamp-2">{asset.description}</p>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-800">
                <span className="text-xs text-gray-500">Creator</span>
                <span className="text-xs font-mono text-emerald-500">
                  {creator?.userId?.split('_')[1] || 'Anonymous'}
                </span>
              </div>
            </div>
          </Link>
        );
      })}</div>
  );
}
