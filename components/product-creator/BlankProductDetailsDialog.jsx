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
  Loader2,
  Shapes // Added icon for shapes
} from 'lucide-react';

export default function BlankProductDetailsDialog({ open, onOpenChange, product, onSelect }) {
  
  const [detailedProduct, setDetailedProduct] = useState(null);
  const [loading, setLoading] = useState(false);

  // Reset state on close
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
          const id = product.catalogProductId || product.id;
          const res = await fetch(`/api/printful/catalog?id=${id}`);
          if (res.ok) {
            const data = await res.json();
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
    const activeProduct = detailedProduct?.product || product;
    const variants = detailedProduct?.variants || activeProduct?.variants || [];
    
    if (!activeProduct) return null;

    const hasVariants = variants.length > 0;
    
    // 1. Detect Technique / Type
    const isAOP = 
      activeProduct.type?.toLowerCase().includes('all-over') || 
      activeProduct.technique?.toLowerCase().includes('all-over') ||
      activeProduct.name?.toLowerCase().includes('all-over'); // Changed .title to .name to match summary

    // 2. Smart Labeling Logic
    // Detect if we should use "Shape" (Name) instead of "Size"
    // Issue: Ornaments often have identical sizes (e.g. "3x3") for different shapes (Heart, Star)
    let useShapeLabels = false;

    if (hasVariants && variants.length > 1) {
        // Check for collisions: Do multiple variants have the same Size but different IDs?
        // (Ignoring color differences)
        const sizeMap = new Map();
        for (const v of variants) {
            const key = `${v.size || 'one-size'}-${v.color || 'no-color'}`;
            if (sizeMap.has(key)) {
                // Collision detected: Two variants have exact same Size+Color key
                // This implies the difference is in the Name (Shape)
                useShapeLabels = true; 
                break;
            }
            sizeMap.set(key, true);
        }
        
        // Also explicitly check for "Ornament" keywords
        if (activeProduct.name?.toLowerCase().includes('ornament')) {
            useShapeLabels = true;
        }
    }

    // Helper to extract Shape from Name
    const getVariantLabel = (v) => {
        if (!useShapeLabels) return v.size || "Standard";
        
        // Try to clean up the name: "Acrylic Ornament - Heart" -> "Heart"
        if (v.name && activeProduct.name) {
            // Remove product name from variant name
            let label = v.name.replace(activeProduct.name, '').replace(/^-/, '').trim();
            // Remove color if present to avoid "Heart / Clear"
            if (v.color) {
                label = label.replace(v.color, '').replace(/[\/\-]/g, '').trim();
            }
            if (label) return label;
        }
        return v.size || "Standard";
    };

    // 3. Aggregate Data
    const uniqueColors = new Map();
    const uniqueOptions = new Set(); // Formerly uniqueSizes
    const prices = new Map(); 
    let inStockCount = 0;

    if (hasVariants) {
      variants.forEach(v => {
        if (v.color) uniqueColors.set(v.color, v.color_code || '#e2e8f0');
        
        const label = getVariantLabel(v);
        uniqueOptions.add(label);

        if (v.in_stock) inStockCount++;
        
        const p = Number(v.retail_price || v.price || 0).toFixed(2);
        if (Number(p) > 0) {
            if (!prices.has(p)) prices.set(p, new Set());
            prices.get(p).add(label);
        }
      });
    }

    // 4. Format for UI
    const sortedOptions = Array.from(uniqueOptions).sort((a, b) => {
       // Custom sort for standard sizes, alpha sort for shapes
       const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
       const idxA = sizeOrder.indexOf(a);
       const idxB = sizeOrder.indexOf(b);
       if (idxA !== -1 && idxB !== -1) return idxA - idxB;
       return a.localeCompare(b);
    });

    const colorList = Array.from(uniqueColors.entries()).map(([name, hex]) => ({ name, hex }));
    
    const priceTable = Array.from(prices.entries()).map(([price, optSet]) => ({
      price,
      options: Array.from(optSet).join(', ')
    })).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

    if (!hasVariants && !loading) {
       const basePrice = Number(activeProduct.retail_price || activeProduct.price || 0).toFixed(2);
       if (basePrice > 0) priceTable.push({ price: basePrice, options: 'Standard' });
    }

    return {
      colors: colorList,
      options: sortedOptions,
      priceTable,
      isAOP,
      technique: activeProduct.technique || (isAOP ? 'Sublimation' : 'DTG Printing'),
      stockStatus: {
        total: variants.length,
        inStock: inStockCount,
        isOutOfStock: hasVariants && inStockCount === 0,
        isLowStock: hasVariants && inStockCount > 0 && inStockCount < variants.length
      },
      useShapeLabels // Flag to change UI icon
    };
  }, [product, detailedProduct, loading]);

  if (!product || !report) return null;

  const displayImage = detailedProduct?.product?.image || product.thumbnailUrl || product.image;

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
                <Badge variant="outline" className="border-slate-700 text-slate-300">
                   {report.technique}
                </Badge>
                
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
            
            {/* LEFT COLUMN: Visuals */}
            <div className="md:col-span-5 bg-white p-8 flex flex-col items-center justify-start border-r border-slate-800/50">
              <div className="aspect-square w-full relative mb-6">
                <img 
                  src={displayImage} 
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </div>
              
              {loading ? (
                 <div className="w-full space-y-2">
                    <div className="h-4 w-24 bg-slate-200 animate-pulse rounded" />
                    <div className="flex gap-2">
                       {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />)}
                    </div>
                 </div>
              ) : report.colors.length > 0 && (
                 <div className="w-full">
                    <h4 className="text-slate-900 font-bold text-sm mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4" /> Available Colors
                    </h4>
                    <div className="flex flex-wrap gap-2">
                       {report.colors.map((c, i) => (
                          <div 
                             key={i}
                             className="w-8 h-8 rounded-full border-2 border-slate-200 shadow-sm relative group/color"
                             style={{ backgroundColor: c.hex }}
                             title={c.name}
                          >
                          </div>
                       ))}
                    </div>
                 </div>
              )}
            </div>

            {/* RIGHT COLUMN: Data Dashboard */}
            <div className="md:col-span-7 p-6 space-y-8 bg-slate-950/50">
              
              {/* Description */}
              <div className="space-y-2">
                 <h3 className="font-semibold text-white flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-500" /> Description
                 </h3>
                 <p className="text-sm text-slate-400 leading-relaxed max-w-prose">
                    {activeProduct.description || "No description available."}
                 </p>
              </div>

              <Separator className="bg-slate-800" />

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-6">
                 
                 {/* Variants (Sizes or Shapes) */}
                 <div className="space-y-2">
                    <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                       {report.useShapeLabels ? (
                           <> <Shapes className="w-4 h-4 text-purple-500" /> Shapes / Options </>
                       ) : (
                           <> <Ruler className="w-4 h-4 text-purple-500" /> Size Range </>
                       )}
                    </h4>
                    {loading ? (
                        <div className="flex gap-2">
                            {[1,2,3].map(i => <div key={i} className="h-6 w-12 bg-slate-800 animate-pulse rounded" />)}
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-1.5">
                           {report.options.length > 0 ? report.options.map(s => (
                              <span key={s} className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono">
                                 {s}
                              </span>
                           )) : <span className="text-slate-500 text-sm">N/A</span>}
                        </div>
                    )}
                 </div>

                 {/* Print Info */}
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

              {/* Pricing Matrix */}
              <div className="space-y-3">
                 <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" /> Base Cost Analysis
                 </h4>
                 
                 <div className="w-full rounded-md border border-slate-800 overflow-hidden text-sm">
                    <div className="grid grid-cols-12 bg-slate-900 p-2 border-b border-slate-800 font-medium text-slate-400">
                       <div className="col-span-8">Variant</div>
                       <div className="col-span-4 text-right">Base Cost</div>
                    </div>
                    
                    {loading ? (
                        <div className="p-4 flex justify-center">
                            <Loader2 className="animate-spin h-5 w-5 text-slate-500" />
                        </div>
                    ) : report.priceTable.map((row, idx) => (
                       <div key={idx} className="grid grid-cols-12 p-2 border-b border-slate-800/50 last:border-0 hover:bg-slate-900/30 transition-colors">
                          <div className="col-span-8 text-slate-300 font-mono text-xs">{row.options}</div>
                          <div className="col-span-4 text-right text-green-400 font-mono font-medium">${row.price}</div>
                       </div>
                    ))}
                 </div>
              </div>

            </div>
          </div>
        </ScrollArea>

        {/* --- FOOTER --- */}
        <DialogFooter className="p-6 border-t border-slate-800 bg-slate-900/50 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-slate-700 hover:bg-slate-800 text-slate-300">
             Close
          </Button>
          <Button 
             onClick={() => {
                onSelect(activeProduct); // Pass the FULL product data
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
