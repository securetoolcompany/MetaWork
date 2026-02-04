'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { DollarSign, User, Globe, Tag, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function IPConsumerDialog({ ipAsset, open, onOpenChange, onLicense }) {
  if (!ipAsset) return null;

  const handleLicense = () => {
    if (onLicense) {
      onLicense(ipAsset);
    }
    onOpenChange(false);
  };

  // Format tags
  const tags = Array.isArray(ipAsset.tags) 
    ? ipAsset.tags 
    : (typeof ipAsset.tags === 'string' ? ipAsset.tags.split(',').map(t => t.trim()) : []);

  // Format categories
  const categories = Array.isArray(ipAsset.category)
    ? ipAsset.category
    : (typeof ipAsset.category === 'string' ? ipAsset.category.split(',') : [ipAsset.category]).filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{ipAsset.name}</DialogTitle>
          <DialogDescription>
            View IP details and licensing information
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
                    src={ipAsset.thumbnailUrl || ipAsset.imageUrl}
                    alt={ipAsset.name}
                    className="object-cover w-full h-full"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Visibility Badge */}
            <Card className="border-border bg-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-semibold">Public IP Asset</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Available for licensing in the global marketplace
                </p>
              </CardContent>
            </Card>

            {/* Description */}
            {ipAsset.description && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {ipAsset.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Categories */}
            {categories.length > 0 && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat, idx) => (
                      <Badge key={idx} variant="secondary">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, idx) => (
                      <Badge key={idx} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Creator & Licensing */}
          <div className="space-y-4">
            {/* Creator Info */}
            {ipAsset.ownerName && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Creator
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-base font-semibold">{ipAsset.ownerName}</p>
                  {ipAsset.ownerUsername && (
                    <p className="text-sm text-muted-foreground">@{ipAsset.ownerUsername}</p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Licensing Fee */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Licensing Fee
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-primary">
                    ${ipAsset.licensingFee?.toFixed(2) || '0.00'}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Per-use royalty added to product cost
                  </p>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help mt-0.5" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>This fee is added to your product's base cost. The creator earns 80% of this fee for each sale.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <div className="text-xs text-muted-foreground">
                      <p className="font-semibold mb-1">How licensing works:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Fee added per product using this IP</li>
                        <li>Creator earns 80% royalty on each sale</li>
                        <li>Automated tracking and payments</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Usage Stats */}
            {ipAsset.usageCount !== undefined && (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Popularity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="text-xs text-muted-foreground mb-1">Used In</div>
                      <div className="text-2xl font-bold">{ipAsset.usageCount || 0}</div>
                      <div className="text-xs text-muted-foreground">products</div>
                    </div>

                    {ipAsset.totalUnitsSold !== undefined && (
                      <div className="p-3 rounded-lg bg-muted/50 border border-border">
                        <div className="text-xs text-muted-foreground mb-1">Units Sold</div>
                        <div className="text-2xl font-bold">{ipAsset.totalUnitsSold || 0}</div>
                        <div className="text-xs text-muted-foreground">total</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* License Action */}
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    Ready to use this IP in your products?
                  </div>
                  <Button 
                    onClick={handleLicense} 
                    className="w-full bg-primary hover:bg-primary/90"
                    size="lg"
                  >
                    License This IP
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">
                    Add to your product design workflow
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-4 border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
