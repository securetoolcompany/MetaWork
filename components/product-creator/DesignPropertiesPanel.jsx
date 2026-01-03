'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  DollarSign, 
  Image as ImageIcon, 
  Trash2, 
  Info,
  Plus,
  Minus,
  ShoppingCart,
  Layers
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Design Properties Panel Component
 * Shows IP usage list, licensing fees, and total cost preview
 */
export default function DesignPropertiesPanel({ 
  selectedIPs = [],
  onRemoveIP,
  onUpdateIPQuantity,
  baseProductPrice = 0,
  adminMarkup = 0,
  productName = 'Product'
}) {
  // Calculate costs
  const costs = useMemo(() => {
    // Group IPs and count usage
    const ipUsageMap = new Map();
    selectedIPs.forEach(ip => {
      const existing = ipUsageMap.get(ip.id);
      if (existing) {
        existing.count += 1;
      } else {
        ipUsageMap.set(ip.id, {
          ...ip,
          count: 1
        });
      }
    });
    
    const ipUsages = Array.from(ipUsageMap.values());
    
    // Calculate total licensing cost
    const totalLicensingCost = ipUsages.reduce((sum, ip) => {
      return sum + (ip.licensingFee || 0) * ip.count;
    }, 0);
    
    // Calculate total product cost
    const productCost = baseProductPrice + adminMarkup;
    const totalCost = productCost + totalLicensingCost;
    
    return {
      ipUsages,
      totalLicensingCost,
      productCost,
      totalCost,
      ipCount: selectedIPs.length,
      uniqueIPCount: ipUsages.length
    };
  }, [selectedIPs, baseProductPrice, adminMarkup]);

  const handleRemove = (ipId) => {
    onRemoveIP?.(ipId);
  };

  const handleQuantityChange = (ipId, delta) => {
    onUpdateIPQuantity?.(ipId, delta);
  };

  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Layers className="h-4 w-4" />
          Design Properties
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          IP usage and cost breakdown
        </p>
      </div>

      {/* IP Usage List */}
      <div className="flex-1 overflow-hidden">
        <div className="p-3 border-b border-border">
          <h4 className="text-xs font-medium text-muted-foreground flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ImageIcon className="h-3 w-3" />
              IP Used ({costs.ipCount})
            </span>
            {costs.uniqueIPCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {costs.uniqueIPCount} unique
              </Badge>
            )}
          </h4>
        </div>

        <ScrollArea className="h-[calc(100%-200px)]">
          <div className="p-2 space-y-2">
            {costs.ipUsages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No IP selected</p>
                <p className="text-xs">Select IP from the library</p>
              </div>
            ) : (
              costs.ipUsages.map(ip => (
                <Card key={ip.id} className="bg-muted/30">
                  <CardContent className="p-2">
                    <div className="flex gap-2">
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded bg-muted flex-shrink-0 overflow-hidden">
                        {ip.thumbnailUrl || ip.imageUrl ? (
                          <img
                            src={ip.thumbnailUrl || ip.imageUrl}
                            alt={ip.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <ImageIcon className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-xs truncate">{ip.name}</h5>
                        <p className="text-xs text-muted-foreground">
                          ${ip.licensingFee?.toFixed(2) || '0.00'} × {ip.count}
                        </p>
                        <p className="text-xs font-semibold text-green-600">
                          = ${((ip.licensingFee || 0) * ip.count).toFixed(2)}
                        </p>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleRemove(ip.id)}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                        
                        {/* Quantity controls */}
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-5 w-5"
                            onClick={() => handleQuantityChange(ip.id, -1)}
                            disabled={ip.count <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-xs font-medium w-4 text-center">{ip.count}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-5 w-5"
                            onClick={() => handleQuantityChange(ip.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Cost Breakdown */}
      <div className="border-t border-border p-3 space-y-2 bg-muted/30">
        <h4 className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <ShoppingCart className="h-3 w-3" />
          Cost Breakdown
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-3 w-3" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="text-xs">
                  Licensing fees are charged per IP usage. 
                  Using the same IP twice = 2× the fee.
                  Fees are collected post-sale.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </h4>

        <div className="space-y-1 text-xs">
          {/* Base product */}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Base Product:</span>
            <span>${baseProductPrice.toFixed(2)}</span>
          </div>
          
          {/* Platform markup */}
          {adminMarkup > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Platform Fee:</span>
              <span>${adminMarkup.toFixed(2)}</span>
            </div>
          )}
          
          {/* IP Licensing */}
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              IP Licensing ({costs.ipCount}×):
            </span>
            <span className="text-green-600">${costs.totalLicensingCost.toFixed(2)}</span>
          </div>
          
          <Separator className="my-2" />
          
          {/* Total */}
          <div className="flex justify-between font-semibold">
            <span>Production Cost:</span>
            <span>${costs.totalCost.toFixed(2)}</span>
          </div>
        </div>

        {/* Revenue distribution note */}
        {costs.ipUsages.length > 0 && (
          <div className="mt-2 p-2 bg-blue-500/10 rounded text-xs text-blue-600">
            <p className="font-medium">Revenue Distribution:</p>
            <ul className="mt-1 space-y-0.5">
              {costs.ipUsages.map(ip => (
                <li key={ip.id} className="flex justify-between">
                  <span className="truncate max-w-[60%]">{ip.name}:</span>
                  <span>${((ip.licensingFee || 0) * ip.count).toFixed(2)} → IP Pool</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
