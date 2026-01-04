import React from 'react';
import { Layers, Trash2, Info, X } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function DesignPropertiesPanel({ 
  selectedIPs = [], 
  onRemoveIP, 
  baseProductPrice = 0,
  productName = 'Product'
}) {
  // 1. Calculate Simple Costs
  // Assuming a default $2.00 license fee if not specified, matching previous logic
  const ipCostTotal = selectedIPs.reduce((sum, ip) => sum + (ip.licensingFee || 2.00), 0);
  const totalCost = Number(baseProductPrice) + ipCostTotal;

  return (
    <div className="h-full flex flex-col bg-slate-900 border-l border-slate-800 text-slate-100">
      
      {/* --- HEADER --- */}
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-sm uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Layers className="w-4 h-4" /> Design Layers
          </h2>
          <p className="text-xs text-slate-500 mt-1 truncate max-w-[150px]" title={productName}>
            {productName}
          </p>
        </div>
        <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">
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
                       +${(ip.licensingFee || 2.00).toFixed(2)} cost
                     </span>
                  </div>
                </div>

                {/* Remove Button (Absolute to top-right of card) */}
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

      {/* --- FOOTER: SIMPLE COST SUMMARY --- */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/50">
        <div className="space-y-2">
          
          <div className="flex justify-between text-xs text-slate-400">
             <span>Base Product</span>
             <span>${Number(baseProductPrice).toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-xs text-slate-400">
             <span className="flex items-center gap-1">
                IP Licensing
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger><Info className="w-3 h-3 text-slate-600" /></TooltipTrigger>
                    <TooltipContent side="top" className="text-xs max-w-[200px] bg-slate-800 border-slate-700">
                      Fees go directly to the original creators when this product sells.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
             </span>
             <span>+${ipCostTotal.toFixed(2)}</span>
          </div>

          <Separator className="bg-slate-700 my-2" />

          <div className="flex justify-between items-center">
             <span className="text-xs font-semibold uppercase text-slate-500">Est. Cost</span>
             <span className="text-sm font-bold text-slate-200 font-mono">
                ${totalCost.toFixed(2)}
             </span>
          </div>
        </div>
      </div>

    </div>
  );
}
