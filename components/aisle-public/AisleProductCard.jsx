'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Star, TrendingUp, Eye, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function AisleProductCard({ 
  product, 
  cardStyle, 
  accentColor,
  showReviews,
  showSalesCounter 
}) {
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    toast.success(`Added ${product.name} to cart!`);
    setShowModal(false);
  };

  // Minimal Card Style
  if (cardStyle === 'minimal') {
    return (
      <>
        <div 
          className="group cursor-pointer"
          onClick={() => setShowModal(true)}
        >
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-lg mb-3">
            <Image
              src={product.imageUrl}
              alt={product.name || 'Product image'}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Info */}
          <div>
            <h3 className="font-medium mb-1 group-hover:opacity-80 transition-opacity">
              {product.name}
            </h3>
            <p className="font-bold" style={{ color: accentColor }}>
              ${product.price.toFixed(2)}
            </p>
          </div>
        </div>

        <ProductModal 
          product={product}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          quantity={quantity}
          setQuantity={setQuantity}
          onAddToCart={handleAddToCart}
          accentColor={accentColor}
          showReviews={showReviews}
          showSalesCounter={showSalesCounter}
        />
      </>
    );
  }

  // Detailed Card Style
  if (cardStyle === 'detailed') {
    return (
      <>
        <div 
          className="group cursor-pointer border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
          onClick={() => setShowModal(true)}
        >
          {/* Image */}
          <div className="relative aspect-square overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name || 'Product image'}              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            
            {/* Badges */}
            <div className="absolute top-2 right-2 flex gap-2">
              {showSalesCounter && product.salesCount > 10 && (
                <Badge className="bg-green-500 text-white">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {product.description}
            </p>

            {/* Stats Row */}
            <div className="flex items-center gap-3 mb-3 text-xs text-muted-foreground">
              {showReviews && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span>4.8 (124)</span>
                </div>
              )}
              {showSalesCounter && (
                <div className="flex items-center gap-1">
                  <ShoppingCart className="w-3 h-3" />
                  <span>{product.salesCount} sold</span>
                </div>
              )}
            </div>

            {/* Price & Button */}
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold" style={{ color: accentColor }}>
                ${product.price.toFixed(2)}
              </span>
              <Button 
                size="sm"
                style={{ backgroundColor: accentColor }}
                className="text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowModal(true);
                }}
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </div>

        <ProductModal 
          product={product}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          quantity={quantity}
          setQuantity={setQuantity}
          onAddToCart={handleAddToCart}
          accentColor={accentColor}
          showReviews={showReviews}
          showSalesCounter={showSalesCounter}
        />
      </>
    );
  }

  // Standard Card Style (default)
  return (
    <>
      <div 
        className="group cursor-pointer border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
        onClick={() => setShowModal(true)}
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.name || 'Product image'}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold mb-2">{product.name}</h3>
          
          {/* Stats */}
          {(showReviews || showSalesCounter) && (
            <div className="flex items-center gap-3 mb-2 text-xs text-muted-foreground">
              {showReviews && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span>4.8</span>
                </div>
              )}
              {showSalesCounter && (
                <span>{product.salesCount} sold</span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold" style={{ color: accentColor }}>
              ${product.price.toFixed(2)}
            </span>
            <Button 
              size="sm" 
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                setShowModal(true);
              }}
            >
              View
            </Button>
          </div>
        </div>
      </div>

      <ProductModal 
        product={product}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        quantity={quantity}
        setQuantity={setQuantity}
        onAddToCart={handleAddToCart}
        accentColor={accentColor}
        showReviews={showReviews}
        showSalesCounter={showSalesCounter}
      />
    </>
  );
}

// Product Detail Modal
function ProductModal({ 
  product, 
  isOpen, 
  onClose, 
  quantity, 
  setQuantity, 
  onAddToCart,
  accentColor,
  showReviews,
  showSalesCounter 
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{product.baseProduct}</DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Product Image */}
          <div className="relative aspect-square rounded-lg overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name || 'Product image'}
              fill
              className="object-cover"
            />
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="flex-1">
              <p className="text-3xl font-bold mb-4" style={{ color: accentColor }}>
                ${product.price.toFixed(2)}
              </p>

              <p className="text-muted-foreground mb-6">
                {product.description}
              </p>

              {/* Stats */}
              <div className="flex gap-6 mb-6">
                {showReviews && (
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    </div>
                    <p className="text-sm text-muted-foreground">4.8/5 (124 reviews)</p>
                  </div>
                )}
                {showSalesCounter && (
                  <div>
                    <p className="font-semibold">{product.salesCount} sold</p>
                    <p className="text-sm text-muted-foreground">Popular item</p>
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Quantity</label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button 
              className="w-full text-white text-lg py-6 mb-3"
              style={{ backgroundColor: accentColor }}
              onClick={onAddToCart}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Add to Cart - ${(product.price * quantity).toFixed(2)}
            </Button>

            {/* Navigation Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Link href="/showroom" className="w-full">
                <Button variant="outline" className="w-full gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Showroom
                </Button>
              </Link>
              <Button variant="outline" className="w-full gap-2" onClick={onClose}>
                <Sparkles className="w-4 h-4" />
                Explore More
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}