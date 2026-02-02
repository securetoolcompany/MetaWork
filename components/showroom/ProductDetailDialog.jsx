'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  ShoppingCart,
  Star,
  MapPin,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';

export default function ProductDetailDialog({ open, onOpenChange, productId }) {
  const [product, setProduct] = useState(null);
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [currentMockupIndex, setCurrentMockupIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open && productId) {
      fetchProductDetails();
    } else {
      // Reset state when dialog closes
      setProduct(null);
      setCreator(null);
      setCurrentMockupIndex(0);
      setQuantity(1);
    }
  }, [open, productId]);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json();
      
      if (data.success && data.product) {
        setProduct(data.product);
        setCreator(data.creator);
        
        // Set default selections
        if (data.product.variants?.length > 0) {
          const firstVariant = data.product.variants[0];
          setSelectedVariant(firstVariant);
          setSelectedColor(firstVariant.color);
          setSelectedSize(firstVariant.size);
        }
        
        setCurrentMockupIndex(0);
      } else {
        toast.error('Product not found');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const handleColorChange = (color) => {
    setSelectedColor(color);
    // Find matching variant
    const variant = product.variants?.find(
      v => v.color === color && v.size === selectedSize
    );
    if (variant) setSelectedVariant(variant);
  };

  const handleSizeChange = (size) => {
    setSelectedSize(size);
    // Find matching variant
    const variant = product.variants?.find(
      v => v.color === selectedColor && v.size === size
    );
    if (variant) setSelectedVariant(variant);
  };

  const handleAddToCart = async () => {
    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id || product._id,
          variantId: selectedVariant?._id,
          quantity,
        }),
      });
      
      if (response.ok) {
        toast.success(`Added ${product.name || product.title} to cart!`);
      } else {
        toast.error('Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  const nextMockup = () => {
    const images = product?.images || product?.mockupImages || [];
    if (images.length > 0) {
      setCurrentMockupIndex((prev) => 
        prev === images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevMockup = () => {
    const images = product?.images || product?.mockupImages || [];
    if (images.length > 0) {
      setCurrentMockupIndex((prev) => 
        prev === 0 ? images.length - 1 : prev - 1
      );
    }
  };

  if (!open) return null;

  const displayImages = product?.images || product?.mockupImages || [];
  const productName = product?.name || product?.title || 'Product';
  const productPrice = selectedVariant?.price || product?.price || 0;
  const productDescription = product?.description || '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">
            {loading ? 'Loading product...' : productName}
          </DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          </div>
        ) : product ? (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left Column - Images */}
            <div className="space-y-4">
              {/* Main Mockup Display */}
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                {displayImages.length > 0 ? (
                  <>
                    <Image
                      src={displayImages[currentMockupIndex]}
                      alt={productName}
                      fill
                      className="object-cover"
                    />
                    {displayImages.length > 1 && (
                      <>
                        <button
                          onClick={prevMockup}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={nextMockup}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </>
                ) : product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={productName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No image available
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {displayImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {displayImages.map((image, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentMockupIndex(idx)}
                      className={`relative w-20 h-20 flex-shrink-0 rounded border-2 overflow-hidden ${
                        currentMockupIndex === idx
                          ? 'border-primary'
                          : 'border-gray-200'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`View ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Details */}
            <div className="space-y-6">
              {/* Header */}
              <div>
                <h2 className="text-3xl font-bold">
                  {productName}
                </h2>
                
                {/* Price & Rating */}
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-3xl font-bold text-primary">
                    ${productPrice.toFixed(2)}
                  </span>
                  {product.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{product.rating}</span>
                      <span className="text-gray-500">
                        ({product.reviewCount || 0} reviews)
                      </span>
                    </div>
                  )}
                </div>

                {/* Creator Info */}
                {creator && (
                  <div className="flex items-center gap-3 mt-4 p-3 bg-gray-50 rounded-lg">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={creator.avatar} />
                      <AvatarFallback>
                        {creator.name?.[0] || creator.username?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium">{creator.name || creator.username}</div>
                      <div className="text-sm text-gray-500">
                        @{creator.username}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/${creator.username}`}>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Profile
                        </Button>
                      </Link>
                      <Link href={`/aisle/${creator.username}`}>
                        <Button variant="outline" size="sm">
                          <MapPin className="w-4 h-4 mr-1" />
                          Aisle
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Description */}
              {productDescription && (
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {productDescription}
                  </p>
                </div>
              )}

              {/* Color Selection */}
              {product.availableColors && product.availableColors.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">
                    Color: <span className="font-normal">{selectedColor}</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.availableColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorChange(color)}
                        className={`px-4 py-2 rounded-md border-2 text-sm font-medium transition-colors ${
                          selectedColor === color
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              {product.availableSizes && product.availableSizes.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">
                    Size: <span className="font-normal">{selectedSize}</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.availableSizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => handleSizeChange(size)}
                        className={`px-4 py-2 rounded-md border-2 text-sm font-medium transition-colors ${
                          selectedSize === size
                            ? 'border-primary bg-primary/10'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div>
                <h3 className="font-semibold mb-2">Quantity</h3>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </Button>
                </div>
              </div>

              {/* Stock Status */}
              {selectedVariant && (
                <div>
                  {selectedVariant.stock > 0 ? (
                    <Badge variant="success">
                      {selectedVariant.stock} in stock
                    </Badge>
                  ) : (
                    <Badge variant="destructive">Out of stock</Badge>
                  )}
                </div>
              )}

              {/* Add to Cart Button */}
              <Button
                onClick={handleAddToCart}
                disabled={selectedVariant && selectedVariant.stock === 0}
                className="w-full py-6 text-lg"
                size="lg"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart - ${(productPrice * quantity).toFixed(2)}
              </Button>

              {/* Reviews Section */}
              {product.reviews && product.reviews.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold text-xl mb-4">
                      Customer Reviews
                    </h3>
                    <div className="space-y-4 max-h-64 overflow-y-auto">
                      {product.reviews.map((review, idx) => (
                        <div key={idx} className="border rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < review.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-medium text-sm">
                              {review.userName}
                            </span>
                            <span className="text-gray-400 text-xs">
                              {new Date(review.date).toLocaleDateString()}
                            </span>
                          </div>
                          {review.title && (
                            <h4 className="font-medium mb-1">{review.title}</h4>
                          )}
                          <p className="text-sm text-gray-700">{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-500">
            Product not found
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
