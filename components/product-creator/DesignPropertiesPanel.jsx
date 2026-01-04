import React, { useState, useMemo, useEffect } from 'react';
import { 
  Layers, 
  DollarSign, 
  Settings, 
  Trash2, 
  AlertCircle,
  Info 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function DesignPropertiesPanel({ 
  selectedIPs, 
  onRemoveIP, 
  onUpdateIPQuantity,
  baseProductPrice,
  variants = [], // NEW: Accept full variants list
  adminMarkup,
  productName
}) {
  const [activeTab, setActiveTab] = useState('layers');
  const [markupPercent, setMarkupPercent] = useState(20);
  
  // NEW: State for selected variant (for cost calculation)
  const [selectedVariantId, setSelectedVariantId] = useState(null);

  // Initialize selected variant when variants load
  useEffect(() => {
    if (variants && variants.length > 0 && !selectedVariantId) {
      // Default to the first variant or a medium size if possible
      const defaultVar = variants.find(v => v.size === 'M') || variants[0];
      setSelectedVariantId(defaultVar.id || defaultVar.variant_id);
    }
  }, [variants, selectedVariantId]);

  // --- COST CALCULATIONS ---
  const costAnalysis = useMemo(() => {
    // 1. Determine Base Price
    let currentBasePrice = Number(baseProductPrice || 0);
    let selectedVariantName = "Standard";

    // If we have variants and one is selected, use its specific price
    if (variants.length > 0 && selectedVariantId) {
        const variant = variants.find(v => (v.id || v.variant_id) === selectedVariantId);
        if (variant) {
            currentBasePrice = Number(variant.retail_price || variant.price || baseProductPrice || 0);
            selectedVariantName = `${variant.size} - ${variant.color || ''}`;
        }
    }

    // 2. Calculate IP Licensing Costs
    // Assume each IP adds $2.00 flat fee for now (mock logic)
    // In real app, this would come from the IP asset's specific terms
    const ipCostPerItem = selectedIPs.reduce((acc, ip) => acc + 2.00, 0);

    // 3. Platform Fees
    const platformFee = Number(adminMarkup || 0);

    // 4. Totals
    const totalBaseCost = currentBasePrice + ipCostPerItem + platformFee;
    const retailPrice = totalBaseCost * (1 + (markupPercent / 100));
    const profit = retailPrice - totalBaseCost;

    return {
      basePrice: currentBasePrice,
      ipCost: ipCostPerItem,
      platformFee,
      totalCost: totalBaseCost,
      retailPrice,
      profit,
      variantName: selectedVariantName
    };
  }, [baseProductPrice, variants, selectedVariantId, selectedIPs, adminMarkup, markupPercent]);


  return (
    <div className="h-full flex flex-col bg-slate-900 border-l border-slate-800 text-slate-100">
      <div className="p-4 border-b border-slate-800 bg-slate-900">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-slate-400">
          Design Properties
        </h2>
        <p className="text-xs text-slate-500 mt-1 truncate">{productName}</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="px-4 pt-2">
          <TabsList className="w-full grid grid-cols-2 bg-slate-800">
            <TabsTrigger value="layers" className="text-xs">
              <Layers className="w-3.5 h-3.5 mr-2" />
              Layers
            </TabsTrigger>
            <TabsTrigger value="cost" className="text-xs">
              <DollarSign className="w-3.5 h-3.5 mr-2" />
              Costs
            </TabsTrigger>
          </TabsList>
        </div>

        {/* --- LAYERS TAB --- */}
        <TabsContent value="layers" className="flex-1 p-0 flex flex-col overflow-hidden data-[state=active]:flex">
          <ScrollArea className="flex-1 p-4">
            {selectedIPs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-500 border border-dashed border-slate-700 rounded-lg">
                <Layers className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-xs">No IP assets added yet.</p>
                <p className="text-[10px] mt-1">Select artwork from the library</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedIPs.map((ip, index) => (
                  <Card key={ip.id || index} className="bg-slate-800 border-slate-700 shadow-sm">
                    <CardContent className="p-3 flex items-start gap-3">
                      <div className="w-12 h-12 bg-slate-900 rounded border border-slate-700 overflow-hidden flex-shrink-0">
                        <img 
                          src={ip.imageUrl} 
                          alt={ip.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-medium text-slate-200 truncate pr-2">
                            {ip.title}
                          </h4>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-slate-500 hover:text-red-400 -mt-1 -mr-1"
                            onClick={() => onRemoveIP(ip.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <Badge variant="outline" className="text-[10px] border-slate-600 text-slate-400">
                            Layer {index + 1}
                          </Badge>
                          <span className="text-[10px] text-green-400 font-mono">
                            +$2.00 License
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        {/* --- COST BREAKDOWN TAB --- */}
        <TabsContent value="cost" className="flex-1 p-4 overflow-y-auto data-[state=active]:flex flex-col gap-6">
          
          {/* 1. Base Product Selection */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Base Product Cost
            </Label>
            
            {variants.length > 1 ? (
              <div className="space-y-2">
                 <Select 
                    value={selectedVariantId ? String(selectedVariantId) : undefined} 
                    onValueChange={(val) => setSelectedVariantId(Number(val))}
                 >
                    <SelectTrigger className="w-full bg-slate-800 border-slate-700 text-xs h-9">
                       <SelectValue placeholder="Select Size/Variant" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-slate-200">
                       {variants.map((v) => (
                          <SelectItem key={v.id || v.variant_id} value={String(v.id || v.variant_id)} className="text-xs">
                             {v.size} {v.color ? `/ ${v.color}` : ''} - ${(Number(v.retail_price || v.price)).toFixed(2)}
                          </SelectItem>
                       ))}
                    </SelectContent>
                 </Select>
                 <p className="text-[10px] text-slate-500">
                    * Costs vary by size and color. Select a variant to estimate.
                 </p>
              </div>
            ) : (
              <div className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700">
                <span className="text-sm text-slate-300">Standard Product</span>
                <span className="font-mono text-sm text-slate-200">
                   ${costAnalysis.basePrice.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          <Separator className="bg-slate-800" />

          {/* 2. Markup Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
               <Label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                 Your Profit Margin
               </Label>
               <span className="text-xs font-bold text-blue-400">{markupPercent}%</span>
            </div>
            <Slider 
              value={[markupPercent]} 
              onValueChange={(vals) => setMarkupPercent(vals[0])}
              max={100} 
              step={1}
              className="py-2"
            />
          </div>

          <Separator className="bg-slate-800" />

          {/* 3. Final Calculation */}
          <div className="space-y-3 bg-slate-800/50 p-4 rounded-lg border border-slate-800">
             <div className="flex justify-between text-xs text-slate-400">
                <span>Base Item ({variants.length > 1 && selectedVariantId ? 'Selected' : 'Base'})</span>
                <span>${costAnalysis.basePrice.toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-xs text-slate-400">
                <span>Licensing Fees ({selectedIPs.length})</span>
                <span>${costAnalysis.ipCost.toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-xs text-slate-400">
                <span>Platform Fee</span>
                <span>${costAnalysis.platformFee.toFixed(2)}</span>
             </div>
             
             <Separator className="bg-slate-700 my-2" />
             
             <div className="flex justify-between text-sm font-medium text-slate-200">
                <span>Total Cost</span>
                <span>${costAnalysis.totalCost.toFixed(2)}</span>
             </div>
             
             <div className="flex justify-between items-end mt-2 pt-2 border-t border-slate-700 border-dashed">
                <span className="text-sm font-bold text-green-400">Est. Profit</span>
                <div className="text-right">
                   <div className="text-lg font-bold text-green-400">${costAnalysis.profit.toFixed(2)}</div>
                   <div className="text-[10px] text-slate-500">at retail price ${costAnalysis.retailPrice.toFixed(2)}</div>
                </div>
             </div>
          </div>

          {/* Warning */}
          <div className="bg-blue-900/20 border border-blue-900/50 p-3 rounded flex gap-2">
             <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
             <p className="text-[10px] text-blue-300 leading-tight">
                Final shipping and taxes are calculated at checkout and paid by the customer. This breakdown only covers production and licensing.
             </p>
          </div>

        </TabsContent>
      </Tabs>
    </div>
  );
}
