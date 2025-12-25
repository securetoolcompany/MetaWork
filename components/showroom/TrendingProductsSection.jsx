'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { userProducts, creatorProfiles } from '@/lib/mock-data';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Star, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TrendingProductsSection() {
  const [startIndex, setStartIndex] = useState(0);
  const itemsToShow = 4;

  // Get trending products (most sales)
  const trendingProducts = userProducts
    .filter(p => p.status === 'live' && p.isPublic)
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 8);

  const canScrollLeft = startIndex > 0;
  const canScrollRight = startIndex + itemsToShow < trendingProducts.length;

  const scrollLeft = () => {
    setStartIndex(Math.max(0, startIndex - itemsToShow));
  };

  const scrollRight = () => {
    setStartIndex(Math.min(trendingProducts.length - itemsToShow, startIndex + itemsToShow));
  };

  const visibleProducts = trendingProducts.slice(startIndex, startIndex + itemsToShow);

  // Helper to find creator by product
  const getCreatorForProduct = (productId) => {
    // In real app, products would have creatorId
    // For now, return first creator as example
    return creatorProfiles[0];
  };

  return (
    <div className="mb-16">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-green-500" />
            Trending Products
          </h2>
          <p className="text-muted-foreground">Hot items everyone's buying</p>
        </div>

        {/* Scroll Controls */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={scrollLeft}
            disabled={!canScrollLeft}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={scrollRight}
            disabled={!canScrollRight}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleProducts.map((product, index) => {
          const creator = getCreatorForProduct(product.id);
          return (
            <Link key={product.id} href={`/aisle/${creator.slug}`}>
              <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Hot Badge */}
                  {product.salesCount > 20 && (
                    <Badge className="absolute top-3 right-3 bg-red-500 text-white border-0 animate-pulse">
                      🔥 Hot
                    </Badge>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-2">by {creator.name}</p>

                  {/* Stats */}
                  <div className="flex items-center gap-3 mb-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span>4.8</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ShoppingCart className="w-3 h-3" />
                      <span>{product.salesCount} sold</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary">${product.price.toFixed(2)}</span>
                    <Button size="sm" variant="outline" className="text-xs">
                      View
                    </Button>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}