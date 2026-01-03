import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, Info, Globe, Ruler } from "lucide-react";

export default function BlankProductDetailsDialog({ open, onOpenChange, product, onSelect }) {
  if (!product) return null;

  // Helper to get price range or single price
  const getPriceDisplay = () => {
    if (product.effectivePrice) return `$${product.effectivePrice}`;
    if (product.variants && product.variants.length > 0) {
      const prices = product.variants.map(v => parseFloat(v.price || v.retail_price || 0)).filter(p => p > 0);
      if (prices.length === 0) return "Price varies";
      const min = Math.min(...prices).toFixed(2);
      const max = Math.max(...prices).toFixed(2);
      return min === max ? `$${min}` : `$${min} - $${max}`;
    }
    return "See details";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-6 pb-4 flex-shrink-0 border-b">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl font-bold">{product.name}</DialogTitle>
              <DialogDescription className="mt-1 flex items-center gap-2">
                <Badge variant="secondary">{product.mainCategory || "Apparel"}</Badge>
                {product.brand && <span className="text-muted-foreground">by {product.brand}</span>}
              </DialogDescription>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-green-600">{getPriceDisplay()}</div>
              <div className="text-xs text-muted-foreground">Base Cost</div>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 p-6">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left Column: Images & Key Specs */}
            <div className="space-y-6">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden border">
                <img 
                  src={product.image || product.thumbnailUrl} 
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                />
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Globe className="h-4 w-4" /> Manufacturing & Fulfillment
                </h4>
                <div className="text-sm text-muted-foreground grid grid-cols-2 gap-2">
                  <div className="bg-muted/50 p-2 rounded">
                    <span className="block text-xs font-medium text-foreground">Technique</span>
                    {product.technique || "DTG Printing"}
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <span className="block text-xs font-medium text-foreground">Sizes</span>
                    {product.sizes ? product.sizes.join(", ") : "S - 3XL"}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Description & Details */}
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2">Description</h4>
                <div 
                  className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description || "No description available." }}
                />
              </div>

              {product.files && (
                <div>
                  <h4 className="font-semibold mb-2">Print Files</h4>
                  <ul className="space-y-1">
                    {product.files.map((file, i) => (
                      <li key={i} className="text-sm flex items-center gap-2 text-muted-foreground">
                        <Check className="h-3 w-3 text-green-500" />
                        {file.title || file.type}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Variant Preview Table */}
              {product.variants && product.variants.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Available Variants</h4>
                  <div className="border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="h-8">Size</TableHead>
                          <TableHead className="h-8">Color</TableHead>
                          <TableHead className="h-8 text-right">Cost</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {product.variants.slice(0, 5).map((v, i) => (
                          <TableRow key={i} className="h-8">
                            <TableCell className="py-1">{v.size}</TableCell>
                            <TableCell className="py-1">{v.color}</TableCell>
                            <TableCell className="py-1 text-right font-medium">
                              ${(parseFloat(v.price || v.retail_price)).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {product.variants.length > 5 && (
                      <div className="p-2 text-xs text-center text-muted-foreground bg-muted/20">
                        + {product.variants.length - 5} more variants
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-4 border-t bg-muted/10 flex-shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={() => { onSelect(product); onOpenChange(false); }}>
            Select Product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
