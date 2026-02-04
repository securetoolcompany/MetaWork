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
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, DollarSign, TrendingUp, AlertCircle, Globe, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';
const IP_CATEGORIES = [
  { value: 'anime-cartoons', label: 'Anime & Cartoons' },
  { value: 'combat-sports', label: 'Combat Sports' },
  { value: 'clubs-organizations', label: 'Clubs & Organizations' },
  { value: 'photography', label: 'Photography' },
  { value: 'nature', label: 'Nature' },
  { value: 'wildlife', label: 'Wildlife' },
  { value: 'water', label: 'Water' },
  { value: 'people', label: 'People' },
  { value: 'landscapes', label: 'Landscapes' },
  { value: 'urban', label: 'Urban' },
  { value: 'mountains-hills', label: 'Mountains & Hills' },
  { value: 'animals', label: 'Animals' },
  { value: 'plants', label: 'Plants' },
  { value: 'drawings-paintings', label: 'Drawings & Paintings' },
];

export default function IPEditDialog({ ipAsset, open, onOpenChange, tutorialStep }) {
  
const [formData, setFormData] = useState({
  name: ipAsset?.name || '',
  description: ipAsset?.description || 'High-quality digital artwork perfect for print-on-demand products',
  category: Array.isArray(ipAsset?.category) 
    ? ipAsset.category.join(',') 
    : (ipAsset?.category || ''),
  tags: Array.isArray(ipAsset?.tags) 
    ? ipAsset.tags.join(', ') 
    : (ipAsset?.tags || 'design, artwork, print, creative'),
  licensingFee: ipAsset?.licensingFee || 2.50,
  isPublic: ipAsset?.isPublic !== undefined ? ipAsset.isPublic : true
});

  const [charCount, setCharCount] = useState(formData.description.length);

  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    if (text.length <= 500) {
      setFormData({ ...formData, description: text });
      setCharCount(text.length);
    }
  };

const handleClaimRevenue = async () => {
  if (!ipAsset.revenuePool?.appId) return toast.error("Vault ID not found");
  
  try {
    toast.loading("Claiming revenue from vault...", { id: 'claim' });
    
    const response = await fetch(`/api/ip/${ipAsset.id}/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
      },
      body: JSON.stringify({
        appId: ipAsset.revenuePool.appId,
        amount: ipAsset.revenuePool.claimableAmount
      })
    });
    
    if (!response.ok) throw new Error('Claim failed');
    
    toast.success("Revenue claimed successfully!", { id: 'claim' });
    onOpenChange(false); // Close to refresh
  } catch (err) {
    toast.error("Claim failed: " + err.message, { id: 'claim' });
  }
};


  // Calculate potential earnings based on current usage
  const currentUsageCount = ipAsset?.usageCount || 0;
  const currentEarnings = ipAsset.revenuePool?.accumulatedRevenue || 0;
  const averageEarningsPerUse = currentUsageCount > 0 ? (currentEarnings / currentUsageCount) : formData.licensingFee;
  
  // Project earnings with new fee
  const projectedEarningsPerUse = formData.licensingFee;
  const potentialIncrease = ((projectedEarningsPerUse - averageEarningsPerUse) / averageEarningsPerUse * 100).toFixed(1);

  const handleSave = async () => {
  if (!formData.name || !formData.category) {
    toast.error('Missing required fields', {
      description: 'Please fill in all required fields'
    });
    return;
  }

  if (formData.isPublic && formData.licensingFee <= 0) {
    toast.error('Invalid licensing fee!', {
      description: 'Public IP requires a licensing fee'
    });
    return;
  }

  if (formData.isPublic && formData.licensingFee < 0.50) {
    toast.error('Licensing fee too low!', {
      description: 'Minimum licensing fee is $0.50 per use'
    });
    return;
  }

  if (formData.isPublic && formData.licensingFee > 20.00) {
    toast.warning('High licensing fee', {
      description: 'High fees may discourage usage. Consider market rates.'
    });
  }

  try {
    toast.loading('Saving changes...', { id: 'save' });

    const response = await fetch(`/api/ip/${ipAsset.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
      },
      body: JSON.stringify({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        tags: typeof formData.tags === 'string' 
  ? formData.tags.split(',').map(t => t.trim()).filter(Boolean)
  : [],

        licensingFee: formData.licensingFee,
        isPublic: formData.isPublic
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update');
    }

    // Check if changing from public to private
    if (ipAsset?.isPublic && !formData.isPublic) {
      toast.success('IP set to private!', {
        description: 'Removed from library. Existing licenses remain active.',
        id: 'save'
      });
    } else if (!ipAsset?.isPublic && formData.isPublic) {
      toast.success('IP set to public!', {
        description: 'Now available in library for licensing.',
        id: 'save'
      });
    } else {
      toast.success('IP updated successfully!', {
        description: 'Your changes have been saved',
        id: 'save'
      });
    }
    
    onOpenChange(false);
    // Trigger refresh if parent provides callback
    if (typeof window !== 'undefined') {
      window.location.reload(); // Simple refresh to show updated data
    }
  } catch (error) {
    console.error('Save error:', error);
    toast.error('Failed to save changes', {
      description: error.message,
      id: 'save'
    });
  }
};


  if (!ipAsset) return null;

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
          <DialogTitle className="text-2xl">Edit IP Asset</DialogTitle>
          <DialogDescription>
            Update your IP details, visibility, licensing fees, and usage information
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Column - IP Details */}
          <div className="space-y-6">
            {/* IP Preview */}
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="aspect-square relative rounded-lg overflow-hidden bg-muted mb-3">
                  <img
                    src={ipAsset.imageUrl}
                    alt={ipAsset.name}
                    className="object-cover w-full h-full"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Visibility Toggle */}
            <Card className="border-border bg-card" id="ip-visibility-toggle">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="isPublic" className="text-base font-semibold">
                      {formData.isPublic ? 'Public IP' : 'Private IP'}
                    </Label>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p><strong>Public:</strong> Available in IP library for licensing. Earn royalties.</p>
                          <p className="mt-1"><strong>Private:</strong> Only you can use. No cost in your products.</p>
                          <p className="mt-1 text-yellow-500">Note: Changing to private won't affect existing licenses.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <div className="flex items-center gap-2">
                    {formData.isPublic ? (
                      <Globe className="h-4 w-4 text-blue-500" />
                    ) : (
                      <Lock className="h-4 w-4 text-gray-500" />
                    )}
                    <Switch
                      id="isPublic"
                      checked={formData.isPublic}
                      onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {formData.isPublic ? (
                    <>🌐 Visible in global IP library. Others can license it for royalties.</>
                  ) : (
                    <>🔒 Private to you. Free to use in your products. Hidden from library.</>
                  )}
                </p>
                {ipAsset.usageCount > 0 && !formData.isPublic && (
                  <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs text-muted-foreground">
                    ⚠️ This IP is used in {ipAsset.usageCount} products. Existing licenses remain active.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Basic Info */}
            <div className="space-y-4" id="ip-basic-info">
              <div className="space-y-2" id="ip-name-field">
                <Label htmlFor="name">IP Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Dragon Logo, Abstract Pattern"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2" id="ip-description-field">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  placeholder="Describe your IP asset and intended use..."
                  className="bg-background border-border min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground text-right">{charCount}/500</p>
              </div>

              <div className="space-y-2" id="ip-category-field">
  <Label htmlFor="category">Categories * (select multiple)</Label>
  <Select 
    value={formData.category} 
    onValueChange={(value) => {
      // Toggle category in/out of array
      const current = formData.category ? formData.category.split(',') : [];
      const newCategories = current.includes(value)
        ? current.filter(c => c !== value)
        : [...current, value];
      setFormData({ ...formData, category: newCategories.join(',') });
    }}
  >
    <SelectTrigger className="bg-background border-border">
      <SelectValue placeholder="Select categories" />
    </SelectTrigger>
    <SelectContent className="max-h-[300px]">
      <SelectItem value="anime-cartoons">Anime & Cartoons</SelectItem>
      <SelectItem value="combat-sports">Combat Sports</SelectItem>
      <SelectItem value="clubs-organizations">Clubs & Organizations</SelectItem>
      <SelectItem value="photography">Photography</SelectItem>
      <SelectItem value="nature">Nature</SelectItem>
      <SelectItem value="wildlife">Wildlife</SelectItem>
      <SelectItem value="water">Water</SelectItem>
      <SelectItem value="people">People</SelectItem>
      <SelectItem value="landscapes">Landscapes</SelectItem>
      <SelectItem value="urban">Urban</SelectItem>
      <SelectItem value="mountains-hills">Mountains & Hills</SelectItem>
      <SelectItem value="animals">Animals</SelectItem>
      <SelectItem value="plants">Plants</SelectItem>
      <SelectItem value="drawings-paintings">Drawings & Paintings</SelectItem>
    </SelectContent>
  </Select>
  
  {/* Selected Categories Pills */}
  {formData.category && (
    <div className="flex flex-wrap gap-2 mt-2">
      {formData.category.split(',').map(cat => {
        const label = {
          'anime-cartoons': 'Anime & Cartoons',
          'combat-sports': 'Combat Sports',
          'clubs-organizations': 'Clubs & Organizations',
          'photography': 'Photography',
          'nature': 'Nature',
          'wildlife': 'Wildlife',
          'water': 'Water',
          'people': 'People',
          'landscapes': 'Landscapes',
          'urban': 'Urban',
          'mountains-hills': 'Mountains & Hills',
          'animals': 'Animals',
          'plants': 'Plants',
          'drawings-paintings': 'Drawings & Paintings'
        }[cat] || cat;
        
        return (
          <Badge 
            key={cat} 
            variant="secondary"
            className="pl-2 pr-1 py-1 flex items-center gap-1"
          >
            {label}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const current = formData.category.split(',');
                const updated = current.filter(c => c !== cat).join(',');
                setFormData({ ...formData, category: updated });
              }}
              className="ml-1 hover:bg-muted rounded-full p-0.5"
            >
              ✕
            </button>
          </Badge>
        );
      })}
    </div>
  )}
</div>



              <div className="space-y-2" id="ip-tags-field">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g. vintage, cool, urban, modern"
                  className="bg-background border-border"
                />
                <p className="text-xs text-muted-foreground">
                  Help others discover your IP with relevant tags
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - Stats & Controls */}
<div className="space-y-4">
  
  {/* VAULT CONTROL - ALWAYS VISIBLE AT TOP */}
  <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
    <CardHeader className="pb-3">
      <CardTitle className="text-sm font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
        <Lock className="h-4 w-4" /> Revenue Vault
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase font-bold">Claimable Balance</p>
          <p className="text-3xl font-black text-white">
            ${ipAsset.revenuePool?.claimableAmount?.toFixed(2) || '0.00'}
          </p>
        </div>
        <Button 
          onClick={handleClaimRevenue}
          disabled={!ipAsset.revenuePool?.claimableAmount || ipAsset.revenuePool.claimableAmount <= 0}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-6"
        >
          CLAIM REVENUE
        </Button>
      </div>
      
      {/* Genesis Split */}
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <div className="text-xs text-muted-foreground mb-2">Revenue Split (On-Chain)</div>
        <div className="flex justify-between text-sm font-semibold mb-1">
          <span>Creator</span><span>80%</span>
        </div>
        <div className="flex justify-between text-sm opacity-50">
          <span>Platform</span><span>20%</span>
        </div>
      </div>
      
      {/* Blockchain Link */}
      {ipAsset.revenuePool?.appId && (
        <a 
          href={`https://testnet.explorer.perawallet.app/application/${ipAsset.revenuePool.appId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-mono text-emerald-500/70 hover:text-emerald-400 break-all bg-black/20 p-2 rounded block transition-colors"
        >
          🔗 Smart Contract: {ipAsset.revenuePool.appId}
        </a>
      )}
    </CardContent>
  </Card>

  {/* LICENSING FEE - ALWAYS VISIBLE */}
  <Card className="border-border bg-card">
    <CardHeader className="pb-3">
      <CardTitle className="text-lg flex items-center gap-2">
        <DollarSign className="h-5 w-5 text-primary" />
        Licensing Fee
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="fee">Per-Use Royalty *</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
          <Input
            id="fee"
            type="number"
            step="0.25"
            min="0.50"
            max="20.00"
            value={formData.licensingFee}
            onChange={(e) => setFormData({ ...formData, licensingFee: parseFloat(e.target.value) || 0 })}
            className="pl-7 bg-background border-border"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          This fee is added to each product's base cost when using this IP
        </p>
      </div>

      {/* Fee Guidance */}
      <div className="p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-muted-foreground">Recommended:</span>
          <span className="font-semibold">$1.50 - $5.00</span>
        </div>
        <div className="text-xs text-muted-foreground">
          {formData.licensingFee < 1.50 ? '⚠️ Lower fees encourage more usage' :
           formData.licensingFee > 5.00 ? '⚠️ Higher fees may limit adoption' :
           '✓ Optimal pricing range'}
        </div>
      </div>
    </CardContent>
  </Card>

  {/* USAGE ANALYTICS - COLLAPSIBLE */}
<details className="group" open>
  <summary className="cursor-pointer list-none">
    <Card className="border-border bg-card hover:bg-muted/50 transition-colors">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Usage Analytics
          </span>
          <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
        </CardTitle>
      </CardHeader>
    </Card>
  </summary>
  <CardContent className="pt-3 space-y-4">
    {/* Key Metrics Grid */}
    <div className="grid grid-cols-2 gap-3">
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <div className="text-xs text-muted-foreground mb-1">Total Uses</div>
        <div className="text-2xl font-bold">{ipAsset.usageCount || 0}</div>
        <div className="text-xs text-muted-foreground">products</div>
      </div>
      
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <div className="text-xs text-muted-foreground mb-1">Total Earnings</div>
        <div className="text-2xl font-bold text-green-500">
          ${ipAsset.revenuePool?.accumulatedRevenue?.toFixed(2) || '0.00'}
        </div>
        <div className="text-xs text-muted-foreground">all-time</div>
      </div>
      
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <div className="text-xs text-muted-foreground mb-1">Avg per Product</div>
        <div className="text-2xl font-bold">
          ${ipAsset.usageCount > 0 ? (ipAsset.revenuePool?.accumulatedRevenue / ipAsset.usageCount).toFixed(2) : '0.00'}
        </div>
        <div className="text-xs text-muted-foreground">per use</div>
      </div>
      
      <div className="p-3 rounded-lg bg-muted/50 border border-border">
        <div className="text-xs text-muted-foreground mb-1">Units Sold</div>
        <div className="text-2xl font-bold">
          {ipAsset.totalUnitsSold || 0}
        </div>
        <div className="text-xs text-muted-foreground">across all products</div>
      </div>
    </div>

    <Separator className="bg-border my-3" />

    {/* Revenue Split Info */}
    <div className="p-3 rounded-lg bg-muted/50 border border-border">
      <div className="text-xs text-muted-foreground mb-2">Revenue Split (On-Chain)</div>
      <div className="flex justify-between text-sm font-semibold mb-1">
        <span>Creator</span><span>80%</span>
      </div>
      <div className="flex justify-between text-sm opacity-50">
        <span>Platform</span><span>20%</span>
      </div>
    </div>

    <Separator className="bg-border my-3" />

    {/* Products Using This IP */}
    {ipAsset.usageCount > 0 ? (
      <div className="space-y-2">
        <div className="text-sm font-semibold flex items-center justify-between">
          <span>Products Using This IP</span>
          <Badge variant="secondary">{ipAsset.usageCount}</Badge>
        </div>
        <div className="space-y-1 max-h-[200px] overflow-y-auto">
          {ipAsset.products?.map((product) => (
            <button
              key={product.id}
              onClick={() => window.open(`/products/${product.id}`, '_blank')}
              className="w-full p-2 rounded bg-muted/30 hover:bg-muted/50 transition-colors text-left flex items-center justify-between group"
            >
              <div className="flex items-center gap-2">
                {product.thumbnailUrl && (
                  <img 
                    src={product.thumbnailUrl} 
                    alt={product.title}
                    className="w-8 h-8 rounded object-cover"
                  />
                )}
                <div>
                  <div className="text-sm font-medium truncate max-w-[180px]">
                    {product.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {product.sales || 0} sales · ${product.price}
                  </div>
                </div>
              </div>
              <span className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                View →
              </span>
            </button>
          ))}
        </div>
      </div>
    ) : (
      <div className="p-4 text-center border-2 border-dashed rounded-lg">
        <p className="text-sm text-muted-foreground">
          No products using this IP yet
        </p>
      </div>
    )}

    {/* Performance Insights */}
    {ipAsset.usageCount > 0 && (
      <>
        <Separator className="bg-border my-3" />
        <div className="space-y-2">
          <div className="text-sm font-semibold">Performance Insights</div>
          <div className="space-y-2 text-sm">
            {ipAsset.revenuePool?.accumulatedRevenue > 100 && (
              <div className="flex items-center gap-2 p-2 rounded bg-green-500/10 text-green-500">
                <span>🎉</span>
                <span>Top performer - Over $100 earned!</span>
              </div>
            )}
            {ipAsset.usageCount >= 5 && (
              <div className="flex items-center gap-2 p-2 rounded bg-blue-500/10 text-blue-500">
                <span>🔥</span>
                <span>Popular IP - Used in {ipAsset.usageCount} products</span>
              </div>
            )}
            {ipAsset.usageCount === 0 && (
              <div className="flex items-center gap-2 p-2 rounded bg-yellow-500/10 text-yellow-500">
                <span>💡</span>
                <span>Tip: Lower your licensing fee to encourage adoption</span>
              </div>
            )}
          </div>
        </div>
      </>
    )}
  </CardContent>
</details>

</div>


        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex-1 bg-primary" id="ip-save-button">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
