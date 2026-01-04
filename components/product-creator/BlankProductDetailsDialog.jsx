import React, { useMemo } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription // Added for accessibility compliance
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Palette, 
  Ruler, 
  DollarSign, 
  Layers, 
  Info, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Paintbrush
} from 'lucide-react';

export default function BlankProductDetailsDialog({ open, onOpenChange, product, onSelect }) {
  
  // --- DATA ANALYSIS (The "Report" Logic) ---
  const report = useMemo(() => {
    if (!product) return null;

    const variants = product.variants || [];
    const hasVariants = variants.length > 0;
    
    // 1. Detect Technique / Type
    const isAOP = 
      product.type?.toLowerCase().includes('all-over') || 
      product.technique?.toLowerCase().includes('all-over') ||
      product.name?.toLowerCase().includes('all-over');

    // 2. Aggregate Data
    const uniqueColors = new Map(); // name -> hex
    const uniqueSizes = new Set();
    const prices = new Map(); // price -> Set of sizes
    let inStockCount = 0;

    if (hasVariants) {
      variants.forEach(v => {
        // Colors
        if (v.color) uniqueColors.set(v.color, v.color_code || '#e2e8f0');
        // Sizes
        if (v.size) uniqueSizes.add(v.size);
        // Stock
        if (v.in_stock) inStockCount++;
        // Prices
        const p = Number(v.retail_price || v.price || 0).toFixed(2);
        if (!prices.has(p)) prices.set(p, new Set());
        prices.get(p).add(v.size);
      });
    }

    // 3. Format for UI
    const sortedSizes = Array.from(uniqueSizes); // Add custom sort here if needed (S, M, L...)
    const colorList = Array.from(uniqueColors.entries()).map(([name, hex]) => ({ name, hex }));
    
    const priceTable = Array.from(prices.entries()).map(([price, sizeSet]) => ({
      price,
      sizes: Array.from(sizeSet).join(', ')
    })).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    // Fallback if no variants (Lite Data)
    if (!hasVariants) {
       const basePrice = Number(product.retail_price || product.price || 0).toFixed(2);
       priceTable.push({ price: basePrice, sizes: 'Standard' });
    }

    return {
      colors: colorList,
      sizes: sortedSizes,
      priceTable,
      isAOP,
      technique: product.technique || (isAOP ? 'Sublimation' : 'DTG Printing'),
      stockStatus: {
        total: variants.length,
        inStock: inStockCount,
        isOutOfStock: hasVariants && inStockCount === 0,
        isLowStock: hasVariants && inStockCount > 0 && inStockCount < variants.length
      }
    };
  }, [product]);

  if (!product || !report) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] p-0 gap-0 bg-slate-950 border-slate-800 text-slate-100 overflow-hidden flex flex-col">
        
        {/* --- HEADER --- */}
        <DialogHeader className="p-6 border-b border-slate-800 bg-slate-900/50 flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-xl font-bold leading-tight">
                {product.name}
              </DialogTitle>
              <DialogDescription className="text-slate-400 mt-1 flex items-center gap-2">
                {/* Tech Badge */}
                <Badge variant="outline" className="border-slate-700 text-slate-300">
                   {report.technique}
                </Badge>
                
                {/* Stock Status Badge */}
                {report.stockStatus.isOutOfStock ? (
                   <Badge variant="destructive" className="flex gap-1 items-center">
                      <XCircle className="w-3 h-3" /> Out of Stock
                   </Badge>
                ) : report.stockStatus.isLowStock ? (
                   <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 flex gap-1 items-center">
                      <AlertTriangle className="w-3 h-3" /> Low Stock
                   </Badge>
                ) : (
                   <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-green-500/20 flex gap-1 items-center">
                      <CheckCircle className="w-3 h-3" /> In Stock
                   </Badge>
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* --- SCROLLABLE BODY --- */}
        <ScrollArea className="flex-1">
          <div className="grid md:grid-cols-12 gap-0 min-h-full">
            
            {/* LEFT COLUMN: Visuals (4 cols) */}
            <div className="md:col-span-5 bg-white p-8 flex flex-col items-center justify-start border-r border-slate-800/50">
              <div className="aspect-square w-full relative mb-6">
                <img 
                  src={product.image || product.thumbnailUrl || product.thumbnail_url} 
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </div>
              
              {/* Visual Color Palette (Large Swatches) */}
              {report.colors.length > 0 && (
                 <div className="w-full">
                    <h4 className="text-slate-900 font-bold text-sm mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4" /> Available Colors ({report.colors.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                       {report.colors.map((c, i) => (
                          <div 
                             key={i}
                             className="w-8 h-8 rounded-full border-2 border-slate-200 shadow-sm transition-transform hover:scale-110 cursor-help relative group/color"
                             style={{ backgroundColor: c.hex }}
                          >
                             {/* Tooltip for Color Name */}
                             <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[10px] rounded opacity-0 group-hover/color:opacity-100 whitespace-nowrap pointer-events-none z-10">
                                {c.name}
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              )}
            </div>

            {/* RIGHT COLUMN: Data Dashboard (7 cols) */}
            <div className="md:col-span-7 p-6 space-y-8 bg-slate-950/50">
              
              {/* 1. Description */}
              <div className="space-y-2">
                 <h3 className="font-semibold text-white flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-500" /> Description
                 </h3>
                 <p className="text-sm text-slate-400 leading-relaxed max-w-prose">
                    {product.description || "No description available for this product."}
                 </p>
              </div>

              <Separator className="bg-slate-800" />

              {/* 2. Specs Grid */}
              <div className="grid grid-cols-2 gap-6">
                 
                 {/* Sizes */}
                 <div className="space-y-2">
                    <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                       <Ruler className="w-4 h-4 text-purple-500" /> Size Range
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                       {report.sizes.length > 0 ? report.sizes.map(s => (
                          <span key={s} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono">
                             {s}
                          </span>
                       )) : <span className="text-slate-500 text-sm">N/A</span>}
                    </div>
                 </div>

                 {/* Print Areas / Layers */}
                 <div className="space-y-2">
                    <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                       <Layers className="w-4 h-4 text-orange-500" /> Print Info
                    </h4>
                    <ul className="text-sm text-slate-400 space-y-1">
                       <li>• {report.isAOP ? "All-Over Print capable" : "Standard Print Area"}</li>
                       <li>• {report.technique}</li>
                       {report.stockStatus.isLowStock && (
                          <li className="text-yellow-500">• Some variants out of stock</li>
                       )}
                    </ul>
                 </div>
              </div>

              <Separator className="bg-slate-800" />

              {/* 3. Pricing Matrix */}
              <div className="space-y-3">
                 <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" /> Base Cost Analysis
                 </h4>
                 
                 <div className="w-full rounded-md border border-slate-800 overflow-hidden text-sm">
                    <div className="grid grid-cols-12 bg-slate-900 p-2 border-b border-slate-800 font-medium text-slate-400">
                       <div className="col-span-8">Variant Sizes</div>
                       <div className="col-span-4 text-right">Base Cost</div>
                    </div>
                    {report.priceTable.map((row, idx) => (
                       <div key={idx} className="grid grid-cols-12 p-2 border-b border-slate-800/50 last:border-0 hover:bg-slate-900/30 transition-colors">
                          <div className="col-span-8 text-slate-300 font-mono text-xs">{row.sizes}</div>
                          <div className="col-span-4 text-right text-green-400 font-mono font-medium">${row.price}</div>
                       </div>
                    ))}
                 </div>
                 <p className="text-[10px] text-slate-500">
                    * Costs shown are base production prices before your profit margin.
                 </p>
              </div>

            </div>
          </div>
        </ScrollArea>

        {/* --- FOOTER --- */}
        <DialogFooter className="p-6 border-t border-slate-800 bg-slate-900/50 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-slate-700 hover:bg-slate-800 text-slate-300">
             Close Report
          </Button>
          <Button 
             onClick={() => {
                onSelect(product);
                onOpenChange(false);
             }}
             disabled={report.stockStatus.isOutOfStock}
             className="bg-blue-600 hover:bg-blue-500 text-white min-w-[140px]"
          >
             <Paintbrush className="w-4 h-4 mr-2" />
             Design Product
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
