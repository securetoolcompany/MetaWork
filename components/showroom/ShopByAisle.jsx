import React from 'react';

export default function ShopByAisle({ items }) {
  if (!items?.length) return <p className="text-center text-gray-500">No Aisles found.</p>;

  return (
    <div className="space-y-12">
      {items.map((aisle) => (
        <div 
          key={aisle._id || aisle.id}
          className="relative rounded-2xl overflow-hidden h-64 flex items-end p-8 group cursor-pointer"
          style={{ borderBottom: `4px solid ${aisle.settings?.primaryColor || '#10b981'}` }}
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
            style={{ backgroundImage: `url(${aisle.settings?.headerImage || aisle.headerImage})` }}
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          
          <div className="relative z-10 w-full flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold">{aisle.settings?.title || aisle.title}</h2>
              <p className="text-gray-300 max-w-xl line-clamp-1">{aisle.settings?.description}</p>
            </div>
            <div className="text-right">
              <span className="block text-sm text-gray-400 uppercase">Views</span>
              <span className="text-2xl font-bold text-emerald-400">{aisle.metrics?.views || 0}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}