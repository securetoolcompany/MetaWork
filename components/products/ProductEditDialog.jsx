'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Upload, DollarSign, TrendingUp, Globe, Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';

export default function ProductEditDialog({ product, open, onOpenChange, tutorialStep }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || 'A custom designed product featuring unique artwork',
    price: product?.price || 0,
    tags: product?.tags || '',
    isPublic: product?.isPublic !== undefined ? product.isPublic : true
  });

  // Calculate costs
  const baseProductCost = {
    "Men's T-Shirt": 12.50,
    "Women's T-Shirt": 12.50,
    "Unisex Hoodie": 25.00,
    "11oz Mug": 8.00,
    "Sticker Sheet": 4.50,
    "Tote Bag": 10.00
  }[product?.baseProduct] || 12.50;

  // Simulate IP costs (in real app, would come from actual IP assets used)
  const ipCosts = [
    { name: 'Dragon Logo', cost: 2.50 },
    { name: 'Abstract Pattern', cost: 1.75 }
  ];
  
  const totalIPCost = ipCosts.reduce((sum, ip) => sum + ip.cost, 0);
  const totalProductionCost = baseProductCost + totalIPCost;
  const suggestedPrice = (totalProductionCost * 2.5).toFixed(2); // 150% markup
  const profit = (formData.price - totalProductionCost).toFixed(2);
  const profitMargin = formData.price > 0 ? (((formData.price - totalProductionCost) / formData.price) * 100).toFixed(1) : 0;

  const handleSave = () => {
    if (!formData.name || !formData.price) {
      toast.error('Missing required fields', {
        description: 'Please fill in product name and price'
      });
      return;
    }

    if (formData.price < totalProductionCost) {
      toast.error('Price too low!', {
        description: `Price must be at least $${totalProductionCost.toFixed(2)} to cover costs`
      });
      return;
    }

    // Check if visibility changed
    if (product?.isPublic && !formData.isPublic) {
      toast.success('Product unlisted from Aisle!', {
        description: 'Hidden from customers. You can re-list anytime.'
      });
    } else if (!product?.isPublic && formData.isPublic) {
      toast.success('Product listed on Aisle!', {
        description: 'Now visible to customers for purchase.'
      });
    } else {
      toast.success('Product updated!', {
        description: 'Your changes have been saved'
      });
    }
    
    onOpenChange(false);
  };

  if (!product) return null;

  return (
    <Dialog 
      open={open} 
      onOpenChange={(newOpen) => {
        // Prevent closing dialog during tutorial steps 3-8 (when user is editing fields)
        if (tutorialStep >= 3 && tutorialStep <= 8) {
          // Don't allow closing during these steps
          return;
        }
        onOpenChange(newOpen);
      }}
    >
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Product</DialogTitle>
          <DialogDescription>
            Update your product details, pricing, and mockups
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Column - Product Details */}
          <div className="space-y-6">
            {/* Product Preview */}
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="aspect-square relative rounded-lg overflow-hidden bg-muted mb-3">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="object-cover w-full h-full"
                  />
                </div>
                <Button variant="outline" className="w-full" size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload New Mockup
                </Button>
              </CardContent>
            </Card>

            {/* Aisle Visibility Toggle */}
            <Card className="border-border bg-card" id="product-visibility">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="isPublicProduct" className="text-base font-semibold">
                      {formData.isPublic ? 'Listed on Aisle' : 'Unlisted'}
                    </Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p><strong>Listed:</strong> Visible on your public Aisle. Customers can purchase.</p>
                          <p className="mt-1"><strong>Unlisted:</strong> Hidden from Aisle. You keep the product but it can't be purchased.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="flex items-center gap-2">
                    {formData.isPublic ? (
                      <Eye className="h-4 w-4 text-green-500" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-gray-500" />
                    )}
                    <Switch
                      id="isPublicProduct"
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formData.isPublic ? (
                    <>👁️ Visible on your public Aisle. Ready for customers to purchase.</>
                  ) : (
                    <>🔒 Hidden from your Aisle. Product saved but not available for sale.</>
                  )}
                </p>
                {!formData.isPublic && product.salesCount > 0 && (
                  <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded text-xs text-muted-foreground">
                    ℹ️ This product has {product.salesCount} sales. De-listing hides it from new customers but keeps your earnings history.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Basic Info */}
            <div className="space-y-4" id="product-basic-info">
              <div className="space-y-2" id="product-name-field">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter product name"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2" id="product-description-field">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your product..."
                  className="bg-background border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-2" id="product-tags-field">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g. vintage, cool, urban"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label>Base Product</Label>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">{product.baseProduct}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Pricing & Costs */}
          <div className="space-y-6">
            {/* Pricing */}
            <Card className="border-border bg-card" id="product-pricing">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Pricing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2" id="product-price-field">
                  <Label htmlFor="price">Retail Price *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                      className="pl-7 bg-background border-border"
                    />
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Suggested Price:</span>
                    <span className="font-semibold text-green-500">${suggestedPrice}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Based on 150% markup for healthy profit margin
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Cost Breakdown */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Cost Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Base Product Cost */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Base Product</span>
                  <span className="font-medium">${baseProductCost.toFixed(2)}</span>
                </div>

                {/* IP Costs */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">IP Royalties</span>
                    <span className="font-medium">${totalIPCost.toFixed(2)}</span>
                  </div>
                  <div className="pl-4 space-y-1">
                    {ipCosts.map((ip, index) => (
                      <div key={index} className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <Badge variant="secondary" className="h-5 px-2 text-xs">IP</Badge>
                          {ip.name}
                        </span>
                        <span className="text-muted-foreground">${ip.cost.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-border" />

                {/* Total Production Cost */}
                <div className="flex items-center justify-between font-semibold">
                  <span>Total Production Cost</span>
                  <span className="text-orange-500">${totalProductionCost.toFixed(2)}</span>
                </div>

                <Separator className="bg-border" />

                {/* Profit */}
                <div className="flex items-center justify-between font-semibold">
                  <span>Profit per Sale</span>
                  <span className={profit >= 0 ? 'text-green-500' : 'text-red-500'}>
                    ${profit}
                  </span>
                </div>

                {/* Profit Margin */}
                <div className="p-3 rounded-lg" style={{
                  background: profitMargin >= 40 ? 'rgba(34, 197, 94, 0.1)' : 
                             profitMargin >= 20 ? 'rgba(234, 179, 8, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                }}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Profit Margin</span>
                    <span className={`text-lg font-bold ${
                      profitMargin >= 40 ? 'text-green-500' : 
                      profitMargin >= 20 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {profitMargin}%
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {profitMargin >= 40 ? '✓ Excellent margin' : 
                     profitMargin >= 20 ? '⚠ Acceptable margin' : '⚠ Low margin - consider raising price'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Product Stats */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Sales</span>
                  <span className="font-semibold">{product.salesCount} units</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Earnings</span>
                  <span className="font-semibold text-green-500">${product.earnings.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={product.status === 'live' ? 'bg-green-600' : 'bg-gray-600'}>
                    {product.status === 'live' ? 'Live' : 'Draft'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex-1 bg-primary" id="product-save-button">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
