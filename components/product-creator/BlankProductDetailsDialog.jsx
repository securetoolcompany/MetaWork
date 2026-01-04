import React, { useMemo, useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription 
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
  Paintbrush,
  Loader2
} from 'lucide-react';

export default function BlankProductDetailsDialog({ open, onOpenChange, product, onSelect }) {
  
  // State to hold the full details (including variants) fetched from API
  const [detailedProduct, setDetailedProduct] = useState(null);
  const [loading, setLoading] = useState(false);

  // Reset state when the modal closes or product changes
  useEffect(() => {
    if (!open) {
      setDetailedProduct(null);
      setLoading(false);
    }
  }, [open]);

  // Fetch full details (variants) on open
  useEffect(() => {
    if (open && product && !detailedProduct) {
      const fetchDetails = async () => {
        setLoading(true);
        try {
          // Use the catalog ID (support both 'id' and 'catalogProductId' naming conventions)
          const id = product.catalogProductId || product.id;
          
          // Call our updated API to get full variant data
          const res = await fetch(`/api/printful/catalog?id=${id}`);
          
          if (res.ok) {
            const data = await res.json();
            // data.product is the info, data.variants is the array we need
            setDetailedProduct(data); 
          }
        } catch (error) {
          console.error("Failed to fetch variants:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchDetails();
    }
  }, [open, product, detailedProduct]);

  // --- DATA ANALYSIS (The "Report" Logic) ---
  const report = useMemo(() => {
    // Prefer detailed data (with variants), fallback to summary data
    const activeProduct = detailedProduct?.product || product;
    const variants = detailedProduct?.variants || activeProduct?.variants || [];
    
    if (!activeProduct) return null;

    const hasVariants = variants.length > 0;
    
    // 1. Detect Technique / Type
    const isAOP = 
      activeProduct.type?.toLowerCase().includes('all-over') || 
      activeProduct.type_name?.toLowerCase().includes('all-over') || 
      activeProduct.technique?.toLowerCase().includes('all-over') ||
      activeProduct.title?.toLowerCase().includes('all-over'); // Changed .name to .title to match Printful raw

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
        if (p > 0) {
           if (!prices.has(p)) prices.set(p, new Set());
           prices.get(p).add(v.size);
        }
      });
    }

    // 3. Format for UI
    // Custom sort for sizes: S, M, L, XL, 2XL...
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
    const sortedSizes = Array.from(uniqueSizes).sort((a, b) => {
       const idxA = sizeOrder.indexOf(a);
       const idxB = sizeOrder.indexOf(b);
       // If both are standard sizes, sort by index. Otherwise alpha sort.
       if (idxA !== -1 && idxB !== -1) return idxA - idxB;
       return a.localeCompare(b);
    });

    const colorList = Array.from(uniqueColors.entries()).map(([name, hex]) => ({ name, hex }));
    
    const priceTable = Array.from(prices.entries()).map(([price, sizeSet]) => ({
      price,
      sizes: Array.from(sizeSet).join(', ')
    })).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    // Fallback if no variants (Lite Data / Loading)
    if (!hasVariants && !loading) {
       const basePrice = Number(activeProduct.retail_price || activeProduct.price || 0).toFixed(2);
       if (basePrice > 0) {
           priceTable.push({ price: basePrice, sizes: 'Standard' });
       }
    }

    return {
      colors: colorList,
      sizes: sortedSizes,
      priceTable,
      isAOP,
      technique: activeProduct.technique || (isAOP ? 'Sublimation' : 'DTG Printing'),
      stockStatus: {
        total: variants.length,
        inStock: inStockCount,
        isOutOfStock: hasVariants && inStockCount === 0,
        isLowStock: hasVariants && inStockCount > 0 && inStockCount < variants.length
      },
      hasData: hasVariants // Flag to know if we have real data
    };
  }, [product, detailedProduct, loading]);

  if (!product || !report) return null;

  // Use the image from the summary (product) initially so it doesn't flicker
  const displayImage = product.thumbnailUrl || product.image || detailedProduct?.product?.image;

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
                {loading ? (
                   <Badge variant="secondary" className="bg-slate-800 text-slate-400">Loading stock...</Badge>
                ) : report.stockStatus.isOutOfStock ? (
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
                  src={displayImage} 
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </div>
              
              {/* Visual Color Palette (Large Swatches) */}
              {loading ? (
                 <div className="w-full space-y-2">
                    <div className="h-4 w-24 bg-slate-200 animate-pulse rounded" />
                    <div className="flex gap-2">
                       {[1,2,3,4].map(i => <div key={i} className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />)}
                    </div>
                 </div>
              ) : report.colors.length > 0 && (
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
                    {product.description || detailedProduct?.product?.description || "No description available for this product."}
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
                    {loading ? (
                        <div className="flex gap-2">
                            <div className="h-6 w-8 bg-slate-800 animate-pulse rounded" />
                            <div className="h-6 w-8 bg-slate-800 animate-pulse rounded" />
                            <div className="h-6 w-8 bg-slate-800 animate-pulse rounded" />
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-1.5">
                           {report.sizes.length > 0 ? report.sizes.map(s => (
                              <span key={s} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono">
                                 {s}
                              </span>
                           )) : <span className="text-slate-500 text-sm">N/A</span>}
                        </div>
                    )}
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
                    
                    {loading ? (
                        <div className="p-4 flex justify-center">
                            <Loader2 className="animate-spin h-5 w-5 text-slate-500" />
                        </div>
                    ) : report.priceTable.map((row, idx) => (
                       <div key={idx} className="grid grid-cols-12 p-2 border-b border-slate-800/50 last:border-0 hover:bg-slate-900/30 transition-colors">
                          <div className="col-span-8 text-slate-300 font-mono text-xs">{row.sizes}</div>
                          <div className="col-span-4 text-right text-green-400 font-mono font-medium">${row.price}</div>
                       </div>
                    ))}
                    
                    {!loading && report.priceTable.length === 0 && (
                        <div className="p-4 text-center text-slate-500 text-xs">
                            No pricing data available.
                        </div>
                    )}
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
             disabled={loading || report.stockStatus.isOutOfStock}
             className="bg-blue-600 hover:bg-blue-500 text-white min-w-[140px]"
          >
             {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paintbrush className="w-4 h-4 mr-2" />}
             Design Product
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
