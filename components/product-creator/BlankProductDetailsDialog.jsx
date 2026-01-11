import React, { useState, useEffect, useMemo } from 'react';
import { Layers, Info, X, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function DesignPropertiesPanel({ 
  selectedIPs = [], 
  onRemoveIP, 
  product, // Receiving the full product object allows us to fetch variants
  baseProductPrice = 0
}) {
  const [variants, setVariants] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [loadingVariants, setLoadingVariants] = useState(false);

  // 1. Smart Fetch: Load variants from the LIVE-FIRST API
  useEffect(() => {
    // Reset if product changes
    setVariants([]);
    setSelectedVariantId(null);

    const loadVariants = async () => {
      if (!product) return;

      // If the product object already has variants (passed from parent), use them
      if (product.variants && product.variants.length > 0) {
        setVariants(product.variants);
        return;
      }

      // Otherwise, fetch them from the dynamic handler
      const id = product.catalogProductId || product.id;
      if (!id) return;

      try {
        setLoadingVariants(true);
        // Path corrected to match app/api/metawork/products/[id]/route.js
        const res = await fetch(`/api/metawork/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          // Your handler returns { success: true, product: { ..., variants: [] } }
          if (data.success && data.product?.variants) {
            setVariants(data.product.variants);
          }
        }
      } catch (error) {
        console.error("Failed to load variants:", error);
      } finally {
        setLoadingVariants(false);
      }
    };

    loadVariants();
  }, [product]);

  // 2. Set Default Variant
  useEffect(() => {
    if (variants.length > 0 && !selectedVariantId) {
      // Default to 'M', 'L' or the first one
      const defaultVar = variants.find(v => v.size === 'L') || variants.find(v => v.size === 'M') || variants[0];
      setSelectedVariantId(defaultVar.id || defaultVar.variant_id);
    }
  }, [variants, selectedVariantId]);

  // 3. Calculate Costs (Live Analysis)
  const costAnalysis = useMemo(() => {
    // Determine Base Price
    let currentBasePrice = Number(baseProductPrice || 0);
    let selectedSize = "Standard";

    if (variants.length > 0 && selectedVariantId) {
       const v = variants.find(i => (i.id || i.variant_id) === selectedVariantId);
       if (v) {
          // Use retail_price from Printful API
          currentBasePrice = Number(v.retail_price || v.price || 0);
          selectedSize = v.size;
       }
    }

    // IP Fees (default $2.00 if missing)
    const ipFees = selectedIPs.reduce((sum, ip) => sum + (Number(ip.licensingFee) || 2.00), 0);
    
    return {
       base: currentBasePrice,
       ip: ipFees,
       total: currentBasePrice + ipFees,
       size: selectedSize
    };
  }, [baseProductPrice, variants, selectedVariantId, selectedIPs]);


  return (
    <div className="h-full flex flex-col bg-slate-900 border-l border-slate-800 text-slate-100">
      
      {/* --- HEADER --- */}
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
        <div className="min-w-0 flex-1 mr-2">
          <h2 className="font-semibold text-sm uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Layers className="w-4 h-4" /> Design Layers
          </h2>
          <p className="text-xs text-slate-500 mt-1 truncate" title={product?.name || 'Product'}>
            {product?.name || 'Product'}
          </p>
        </div>
        <Badge variant="outline" className="text-xs border-slate-700 text-slate-400 flex-shrink-0">
          {selectedIPs.length} {selectedIPs.length === 1 ? 'Asset' : 'Assets'}
        </Badge>
      </div>

      {/* --- LAYERS LIST --- */}
      <ScrollArea className="flex-1 p-4">
        {selectedIPs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-500 border border-dashed border-slate-700 rounded-lg bg-slate-800/30">
            <Layers className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">No IP assets selected</p>
            <p className="text-[10px] opacity-70">Add artwork from the library</p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedIPs.map((ip, index) => (
              <div 
                key={ip.id || index} 
                className="group relative flex items-start gap-3 p-3 rounded-md bg-slate-800 border border-slate-700 hover:border-slate-600 transition-colors"
              >
                {/* Thumbnail */}
                <div className="w-10 h-10 bg-slate-950 rounded border border-slate-700 overflow-hidden flex-shrink-0">
                  <img 
                    src={ip.imageUrl || ip.thumbnailUrl} 
                    alt={ip.title || ip.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-medium text-slate-200 truncate pr-6" title={ip.title || ip.name}>
                      {ip.title || ip.name || 'Untitled Asset'}
                    </h4>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                     <span className="text-[10px] font-mono text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">
                       +${(Number(ip.licensingFee) || 2.00).toFixed(2)} cost
                     </span>
                  </div>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => onRemoveIP(ip.id)}
                  className="absolute top-2 right-2 text-slate-500 hover:text-red-400 transition-colors p-1"
                  title="Remove layer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* --- FOOTER: COST DROPDOWN --- */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-3">
        
        {/* Base Product Row with Dropdown */}
        <div className="flex justify-between items-center h-8">
           <span className="text-xs text-slate-400">Base Product</span>
           
           {loadingVariants ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                 <Loader2 className="w-3 h-3 animate-spin" /> Loading sizes...
              </div>
           ) : variants.length > 1 ? (
              <Select 
                 value={selectedVariantId ? String(selectedVariantId) : ''} 
                 onValueChange={(val) => setSelectedVariantId(Number(val))}
              >
                <SelectTrigger className="w-[140px] h-7 text-xs bg-slate-800 border-slate-700 text-slate-200 focus:ring-0">
                  <SelectValue placeholder="Select Size" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700 text-slate-200 max-h-[200px]">
                  {variants.map((v) => (
                    <SelectItem key={v.id || v.variant_id} value={String(v.id || v.variant_id)} className="text-xs focus:bg-slate-700 focus:text-slate-100">
                      <span className="flex justify-between w-full gap-4">
                        <span>{v.size} {v.color && `/ ${v.color}`}</span>
                        <span className="font-mono">${Number(v.retail_price || v.price).toFixed(2)}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
           ) : (
              <span className="text-xs text-slate-300 font-mono">
                ${costAnalysis.base.toFixed(2)}
              </span>
           )}
        </div>

        {/* IP Cost Row */}
        <div className="flex justify-between text-xs text-slate-400">
           <span className="flex items-center gap-1">
              IP Licensing
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger><Info className="w-3 h-3 text-slate-600" /></TooltipTrigger>
                  <TooltipContent side="top" className="text-xs max-w-[200px] bg-slate-800 border-slate-700 text-slate-300">
                    Fees go directly to the original creators when this product sells.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
           </span>
           <span>+${costAnalysis.ip.toFixed(2)}</span>
        </div>

        <Separator className="bg-slate-700" />

        {/* Total Cost */}
        <div className="flex justify-between items-center">
           <span className="text-xs font-semibold uppercase text-slate-500">Est. Cost</span>
           <span className="text-sm font-bold text-slate-200 font-mono">
              ${costAnalysis.total.toFixed(2)}
           </span>
        </div>
      </div>

    </div>
  );
}