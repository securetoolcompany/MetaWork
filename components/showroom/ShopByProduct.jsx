'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Star, TrendingUp, Sparkles, Tag, Loader2 } from 'lucide-react';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';

const productCategories = [
  { id: 'all', name: 'All Products' },
  { id: 'apparel', name: 'Apparel', types: ["Men's T-Shirt", "Women's T-Shirt", "Unisex Hoodie", "Unisex Heavy Cotton Tee | Gildan 5000", "Unisex Performance Crew Neck T-Shirt | A4 N3142"] },
  { id: 'accessories', name: 'Accessories', types: ['Tote Bag'] },
  { id: 'home', name: 'Home & Living', types: ['11oz Mug'] },
  { id: 'stickers', name: 'Stickers', types: ['Sticker Sheet'] },
];

export default function ShopByProduct({ searchQuery, products: passedProducts, loading: passedLoading }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('trending');

  // Use passed products or empty array
  const products = passedProducts || [];
  const loading = passedLoading ?? false;

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Category filter
    if (selectedCategory !== 'all') {
      const category = productCategories.find(c => c.id === selectedCategory);
      if (category && category.types) {
        filtered = filtered.filter(p => {
          const baseProduct = p.baseProduct || p.catalogProductName || '';
          return category.types.some(type => 
            baseProduct.toLowerCase().includes(type.toLowerCase()) ||
            type.toLowerCase().includes(baseProduct.toLowerCase())
          );
        });
      }
    }

    // Sort
    if (sortBy === 'trending') {
      filtered.sort((a, b) => (b.sales || b.salesCount || 0) - (a.sales || a.salesCount || 0));
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'price-low') {
      filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    return filtered;
  }, [products, selectedCategory, sortBy]);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);
  const trendingProducts = useMemo(() => 
    [...products].sort((a, b) => (b.sales || b.salesCount || 0) - (a.sales || a.salesCount || 0)).slice(0, 6),
    [products]
  );
  const dealsProducts = useMemo(() => 
    products.map(p => ({ ...p, discount: 30 })).slice(0, 4),
    [products]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading products...</span>
      </div>
    );
  }

  // If no products, show empty state
  if (products.length === 0) {
    return (
      <div className="flex gap-6">
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-20">
            <AisleAdPlacement type="sidebar" accentColor="#3b82f6" />
          </div>
        </div>
        <div className="flex-1">
          <Card className="p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No products available</h3>
            <p className="text-muted-foreground">Check back later for new products from our creators</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <div className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-20">
          <AisleAdPlacement type="sidebar" accentColor="#3b82f6" />
        </div>
      </div>

      <div className="flex-1">
        {/* Deals Section */}
        {dealsProducts.length > 0 && (
          <div className="mb-12 bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-lg p-6 border border-red-500/20">
            <div className="flex items-center gap-2 mb-6">
              <Tag className="w-6 h-6 text-red-500" />
              <h2 className="text-3xl font-bold">Hot Deals</h2>
              <Badge className="bg-red-500 text-white">Up to 30% OFF</Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {dealsProducts.map((product) => (
                <ProductCard key={`deal-${product.id}`} product={product} isDeal discount={product.discount} />
              ))}
            </div>
          </div>
        )}

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              <h2 className="text-3xl font-bold">Featured Products</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={`featured-${product.id}`} product={product} featured />
              ))}
            </div>
          </div>
        )}

        {/* Trending Products */}
        {trendingProducts.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-green-500" />
              <h2 className="text-3xl font-bold">Trending Now</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {trendingProducts.slice(0, 6).map((product) => (
                <ProductCard key={`trending-${product.id}`} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Shop by Category</h3>
          <div className="flex flex-wrap gap-2">
            {productCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
                {selectedCategory === cat.id && (
                  <Badge className="ml-2" variant="secondary">
                    {filteredProducts.length}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">
            {selectedCategory === 'all' ? 'All Products' : productCategories.find(c => c.id === selectedCategory)?.name}
            <span className="text-muted-foreground text-base ml-2">({filteredProducts.length} items)</span>
          </h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 rounded-md border bg-background"
          >
            <option value="trending">Trending</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        {/* Products Grid with Ads */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filteredProducts.map((product, index) => (
            <React.Fragment key={product.id}>
              <ProductCard product={product} />
              {(index + 1) % 9 === 0 && index < filteredProducts.length - 1 && (
                <div className="col-span-2 md:col-span-3">
                  <AisleAdPlacement type="in-grid" accentColor="#3b82f6" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <Card className="p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search term</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, featured, isDeal, discount }) {
  const [imgError, setImgError] = useState(false);
  
  const originalPrice = isDeal ? (product.price || 0) / (1 - (discount || 0) / 100) : (product.price || 0) * 1.3;
  const productName = product.title || product.name || 'Product';
  const productPrice = product.price || 0;
  
  // Get best available image (already normalized by API)
  const imageUrl = product.imageUrl;
  const salesCount = product.sales || product.salesCount || 0;
  
  return (
    <Link href={`/showroom/product/${product.id}`}>
      <Card className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={productName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => {
                console.warn(`Image failed for ${product.id}:`, imageUrl);
                setImgError(true);
              }}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
              <span className="text-4xl mb-2">📦</span>
              <span className="text-xs text-muted-foreground">Image Loading...</span>
            </div>
          )}
          {salesCount > 20 && (
            <Badge className="absolute top-2 right-2 bg-red-500 text-white">
              🔥 Hot
            </Badge>
          )}
          {featured && (
            <Badge className="absolute top-2 left-2 bg-yellow-500 text-black">
              <Star className="w-3 h-3 mr-1 fill-current" />
              Featured
            </Badge>
          )}
          {isDeal && (
            <Badge className="absolute top-2 left-2 bg-red-500 text-white">
              🏷️ {discount}% OFF
            </Badge>
          )}
        </div>

        <div className="p-3">
          <h3 className="font-semibold mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {productName}
          </h3>
          <p className="text-xs text-muted-foreground mb-2">{product.baseProduct || product.catalogProductName || 'Product'}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-primary">${productPrice.toFixed(2)}</span>
              {isDeal && (
                <span className="text-sm text-muted-foreground line-through">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span>4.8</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
