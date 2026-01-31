'use client';
import { useState } from 'react';
import { Image as ImageIcon, Zap, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AisleIPAssetCard({ asset, accentColor = '#3b82f6' }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const handleMint = () => {
    // Navigate to minting page
    window.location.href = `/vault/${asset._id}`;
  };
  
  return (
    <div className="group relative bg-gray-900/50 rounded-lg overflow-hidden border border-gray-800 hover:border-gray-600 transition-all duration-300 hover:shadow-xl hover:scale-105">
      {/* Image */}
      <div className="relative aspect-square bg-gray-800/50">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-gray-600 animate-pulse" />
          </div>
        )}
        <img
          src={asset.imageUrl}
          alt={asset.title}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />
        
        {/* Collection Badge */}
        {asset.collection && asset.collection !== 'default' && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/80 rounded text-xs text-white">
            {asset.collection}
          </div>
        )}
        
        {/* Status Badge */}
        <div 
          className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-semibold"
          style={{ backgroundColor: accentColor }}
        >
          Available
        </div>
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <Button
            onClick={handleMint}
            className="gap-2"
            style={{ backgroundColor: accentColor }}
          >
            <Zap className="w-4 h-4" />
            View Details
          </Button>
        </div>
      </div>
      
      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-white truncate group-hover:text-blue-400 transition-colors">
          {asset.title || 'Untitled'}
        </h3>
        
        {asset.description && (
          <p className="text-sm text-gray-400 mt-1 line-clamp-2">
            {asset.description}
          </p>
        )}
        
        {asset.tags && asset.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {asset.tags.slice(0, 3).map((tag, idx) => (
              <span 
                key={idx}
                className="text-xs px-2 py-0.5 bg-gray-800 rounded-full text-gray-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
