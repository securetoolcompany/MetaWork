'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { creatorProfiles } from '@/lib/mock-data';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  TrendingUp,
  Heart,
  Share2,
  Check,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import ShowroomNav from '@/components/showroom/ShowroomNav';
import { useCart } from '@/lib/CartContext';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);

  // Fetch product from DB (via API) to get Creator-Set Price and Live Specs
  useEffect(() => {
    async function getProductData() {
      try {
        const res = await fetch(`/api/metawork/products/${params.id}`);
        const data = await res.json();

        if (data.success) {
          const p = data.product || null;
          setProduct(p);

          if (p && Array.isArray(p.variants) && p.variants.length > 0) {
            setSelectedSize(p.variants[0].size || 'OS');
            setSelectedColor(p.variants[0].color || 'Default');
          }
        } else {
          toast.error('Product not found');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        toast.error('Failed to load product data');
      } finally {
        setLoading(false);
      }
    }

    if (params && params.id) {
      getProductData();
    }
  }, [params?.id]);

  const creator = creatorProfiles[0]; // Logic for specific creator would go here

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
      price: product.price,
    });
    toast.success('Added to cart');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium">
          Fetching live availability...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Product Not Found</h1>
          <Link href="/showroom">
            <Button>Back to Showroom</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Derive safe image src and alt from both API + seeded fields
  const imageSrc =
    product.imageUrl ||
    product.thumbnail_url ||
    product.image ||
    product.thumbnailUrl ||
    (Array.isArray(product.mockupImages) ? product.mockupImages[0] : null) ||
    null;

  const imageAlt = product.name || product.title || 'Product image';
  const productTitle = product.name || product.title || 'Product';

  // Simple derived value instead of useMemo
  const uniqueSizes = (product.variants || [])
    .map((v) => v.size)
    .filter(Boolean)
    .filter((value, index, self) => self.indexOf(value) === index);

  return (
    <div className="min-h-screen bg-background">
      <ShowroomNav />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/showroom" className="hover:text-foreground">
            Showroom
          </Link>
          <span>/</span>
          <span className="text-foreground">{productTitle}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Product Image Display */}
              <div className="space-y-4">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-muted border">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={imageAlt}
                      fill
                      className="object-cover"
                      priority
                      sizes="(min-width: 1024px) 400px, 100vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                      No image available
                    </div>
                  )}
                </div>
              </div>

              {/* Product Information and Controls */}
              <div className="space-y-6">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{productTitle}</h1>
                  <p className="text-muted-foreground capitalize">
                    {product.type || product.printfulCategory || 'Apparel'}
                  </p>
                </div>

                {/* Price: Derived from Creator's DB entry */}
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-bold text-primary">
                    ${Number(product.price || 0).toFixed(2)}
                  </span>
                  <Badge
                    variant="outline"
                    className="bg-primary/5 text-primary border-primary/20"
                  >
                    Creator Original
                  </Badge>
                </div>

                <Separator />

                {/* Size Selector: Populated from live Printful variants */}
                {uniqueSizes.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold mb-3">
                      Available Sizes
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {uniqueSizes.map((size) => (
                        <Button
                          key={size}
                          variant={
                            selectedSize === size ? 'default' : 'outline'
                          }
                          onClick={() => setSelectedSize(size)}
                          className="min-w-[64px]"
                        >
                          {size}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity Control */}
                <div>
                  <label className="block text-sm font-semibold mb-3">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setQuantity((q) => Math.max(1, q - 1))
                      }
                    >
                      -
                    </Button>
                    <span className="w-12 text-center font-bold text-lg">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity((q) => q + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Main Actions */}
                <div className="space-y-3">
                  <Button
                    className="w-full text-lg py-7 shadow-lg"
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Add to Cart — $
                    {(Number(product.price || 0) * quantity).toFixed(2)}
                  </Button>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      onClick={() => setIsFavorited(!isFavorited)}
                      className="gap-2"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFavorited
                            ? 'fill-red-500 text-red-500 border-none'
                            : ''
                        }`}
                      />
                      {isFavorited ? 'Saved' : 'Save'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        toast.success('Link copied!');
                      }}
                      className="gap-2"
                    >
                      <Share2 className="w-5 h-5" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Information Tabs: Details and Shipping */}
            <Tabs defaultValue="details">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Product Specs</TabsTrigger>
                <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">
                    Live Product Specifications
                  </h3>
                  <div className="prose prose-sm max-w-none text-muted-foreground">
                    {product.description ||
                      'Crafted with precision using the MetaWork creator engine and fulfilled via the global Printful network.'}
                  </div>
                  <div className="mt-8 grid grid-cols-2 gap-6 text-sm border-t pt-6">
                    <div>
                      <span className="font-bold text-foreground block mb-1">
                        Fulfillment
                      </span>
                      <span className="text-muted-foreground">
                        Direct-to-Garment (DTG)
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-foreground block mb-1">
                        Production
                      </span>
                      <span className="text-muted-foreground">
                        On-demand (approx. 2-5 days)
                      </span>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="shipping" className="mt-6">
                <Card className="p-6 text-muted-foreground">
                  Orders are typically fulfilled within 2-5 business days.
                  Shipping rates and delivery estimates are calculated at
                  checkout based on your location.
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar: Creator Engagement and Ads */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <AisleAdPlacement type="sidebar" accentColor="#3b82f6" />
              <Card className="p-5 border-primary/10 bg-primary/[0.02]">
                <h4 className="font-bold text-foreground mb-3">
                  The Creator
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  {creator.bio}
                </p>
                <Link href={`/aisle/${creator.slug}`}>
                  <Button variant="default" className="w-full gap-2">
                    Visit Aisle <TrendingUp className="w-4 h-4" />
                  </Button>
                </Link>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
