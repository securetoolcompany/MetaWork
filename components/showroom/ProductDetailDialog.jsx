'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { X, ShoppingCart, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

function normalizeProduct(rawProduct) {
  if (!rawProduct) return null;

  const existingVariations = Array.isArray(rawProduct.variations) ? rawProduct.variations : [];
  const baseVariants = Array.isArray(rawProduct.baseProduct?.variants) ? rawProduct.baseProduct.variants : [];

  const normalizedVariations =
    existingVariations.length > 0
      ? existingVariations
      : baseVariants.map((v) => ({
          id: String(v.id),
          printfulVariantId: v.id,
          price: v.price,
          image: v.image,
          name: v.name,
          attributes: {
            pa_color: v.color,
            pa_size: v.size,
          },
          in_stock: v.in_stock ?? true,
        }));

  return {
    ...rawProduct,
    variations: normalizedVariations,
  };
}

function ProductDetailContent({
  product,
  creator,
  relatedProducts,
  loading,
  selectedColor,
  setSelectedColor,
  selectedSize,
  setSelectedSize,
  selectedVariation,
  setSelectedVariation,
  quantity,
  setQuantity,
  currentMockupIndex,
  setCurrentMockupIndex,
  handleAddToCart,
  addingToCart,
}) {
  const mockups = Array.isArray(product?.mockups) && product.mockups.length > 0
    ? product.mockups
    : product?.imageUrl
      ? [product.imageUrl]
      : [];

  const variations = Array.isArray(product?.variations) ? product.variations : [];

  const availableColors = Array.from(
    new Set(variations.map((v) => v?.attributes?.pa_color).filter(Boolean))
  );

  const availableSizes = Array.from(
    new Set(
      variations
        .filter((v) => !selectedColor || v?.attributes?.pa_color === selectedColor)
        .map((v) => v?.attributes?.pa_size)
        .filter(Boolean)
    )
  );

  const displayedPrice = selectedVariation?.price || product?.price || 0;

  const nextMockup = () => {
    if (mockups.length < 2) return;
    setCurrentMockupIndex((prev) => (prev + 1) % mockups.length);
  };

  const prevMockup = () => {
    if (mockups.length < 2) return;
    setCurrentMockupIndex((prev) => (prev - 1 + mockups.length) % mockups.length);
  };

  useEffect(() => {
    if (!variations.length) return;

    const nextVariation =
      variations.find(
        (v) =>
          (!selectedColor || v?.attributes?.pa_color === selectedColor) &&
          (!selectedSize || v?.attributes?.pa_size === selectedSize)
      ) || null;

    if (nextVariation) {
      setSelectedVariation(nextVariation);
    }
  }, [selectedColor, selectedSize, variations, setSelectedVariation]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center text-sm text-zinc-400">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[420px] items-center justify-center text-sm text-zinc-400">
        Product not found.
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-2xl bg-zinc-100">
          {mockups.length > 0 ? (
            <img
              src={mockups[currentMockupIndex]}
              alt={product?.title || product?.name || 'Product image'}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm text-zinc-500">
              No image available
            </div>
          )}

          {mockups.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevMockup}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-zinc-900 shadow"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextMockup}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-zinc-900 shadow"
                aria-label="Next image"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {mockups.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {mockups.map((mockup, index) => (
              <button
                key={`${mockup}-${index}`}
                type="button"
                onClick={() => setCurrentMockupIndex(index)}
                className={`overflow-hidden rounded-lg border ${
                  currentMockupIndex === index ? 'border-zinc-900' : 'border-zinc-200'
                }`}
              >
                <img
                  src={mockup}
                  alt={`Product preview ${index + 1}`}
                  className="aspect-square w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            {product?.title || product?.name || 'Untitled product'}
          </h1>

          {creator?.username ? (
            <p className="text-sm text-zinc-500">
              By{' '}
              <Link href={`/aisle/${creator.username}`} className="underline underline-offset-4">
                {creator.name || creator.username}
              </Link>
            </p>
          ) : null}

          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-zinc-900">
              ${Number(displayedPrice).toFixed(2)}
            </span>
            {product?.price && Number(product?.price) !== Number(displayedPrice) ? (
              <span className="text-sm text-zinc-500">Base price ${Number(product.price).toFixed(2)}</span>
            ) : null}
          </div>
        </div>

        {product?.description ? (
          <p className="text-sm leading-6 text-zinc-600">{product.description}</p>
        ) : null}

        {availableColors.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-zinc-900">Color</h2>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    const nextSize =
                      variations.find((v) => v?.attributes?.pa_color === color)?.attributes?.pa_size || null;
                    if (nextSize) setSelectedSize(nextSize);
                  }}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    selectedColor === color
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-300 bg-white text-zinc-900'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {availableSizes.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-zinc-900">Size</h2>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const sizeVariation = variations.find(
                  (v) =>
                    (!selectedColor || v?.attributes?.pa_color === selectedColor) &&
                    v?.attributes?.pa_size === size
                );

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      if (sizeVariation) setSelectedVariation(sizeVariation);
                    }}
                    className={`rounded-lg border px-4 py-2 text-sm ${
                      selectedSize === size
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300 bg-white text-zinc-900'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!variations.length && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            This product has no selectable variations configured.
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-sm font-medium text-zinc-900">Quantity</h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            >
              -
            </button>
            <span className="min-w-8 text-center text-sm font-medium">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            >
              +
            </button>
          </div>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={addingToCart || !product?._id || (variations.length > 0 && !selectedVariation)}
          className="w-full gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          {addingToCart ? 'Adding...' : 'Add to Cart'}
        </Button>

        {relatedProducts?.length > 0 && (
          <div className="space-y-4 pt-4">
            <h2 className="text-sm font-medium text-zinc-900">Related products</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  className="rounded-xl border border-zinc-200 p-3 transition hover:border-zinc-400"
                >
                  <div className="mb-3 overflow-hidden rounded-lg bg-zinc-100">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title || item.name || 'Related product'}
                        className="aspect-square w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-square items-center justify-center text-xs text-zinc-500">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="line-clamp-2 text-sm font-medium text-zinc-900">
                      {item.title || item.name || 'Untitled'}
                    </p>
                    <p className="text-sm text-zinc-600">${Number(item.price || 0).toFixed(2)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailDialog({
  open = true,
  onOpenChange = (_open) => {},
  productId,
  asPage = false,
}) {
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [creator, setCreator] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [currentMockupIndex, setCurrentMockupIndex] = useState(0);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json();

      if (data?.success && data?.product) {
        const normalizedProduct = normalizeProduct(data.product);

        setProduct(normalizedProduct);
        setCreator(data.creator || null);
        setRelatedProducts(Array.isArray(data.relatedProducts) ? data.relatedProducts : []);
        setCurrentMockupIndex(0);

        if (normalizedProduct?.variations?.length > 0) {
          const firstVariation = normalizedProduct.variations[0];
          setSelectedVariation(firstVariation);
          setSelectedColor(firstVariation?.attributes?.pa_color || null);
          setSelectedSize(firstVariation?.attributes?.pa_size || null);
        } else {
          setSelectedVariation(null);
          setSelectedColor(null);
          setSelectedSize(null);
        }
      } else {
        setProduct(null);
        toast.error('Product not found');
      }
    } catch (error) {
      setProduct(null);
      toast.error('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!productId) return;
    if (!asPage && !open) return;
    fetchProductDetails();
  }, [productId, open, asPage]);

  const handleAddToCart = async () => {
    if (!product?._id) {
      toast.error('Product not found');
      return;
    }

    if (product?.variations?.length > 0 && !selectedVariation?.id) {
      toast.error('Please select a variation');
      return;
    }

    setAddingToCart(true);
    try {
      const variationId = selectedVariation?.id?.toString() || null;
      const result = await addToCart(product._id, variationId, quantity);

      if (result?.success) {
        toast.success('Added to cart');
      } else {
        toast.error(result?.error || 'Failed to add to cart');
      }
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const content = (
    <ProductDetailContent
      product={product}
      creator={creator}
      relatedProducts={relatedProducts}
      loading={loading}
      selectedColor={selectedColor}
      setSelectedColor={setSelectedColor}
      selectedSize={selectedSize}
      setSelectedSize={setSelectedSize}
      selectedVariation={selectedVariation}
      setSelectedVariation={setSelectedVariation}
      quantity={quantity}
      setQuantity={setQuantity}
      currentMockupIndex={currentMockupIndex}
      setCurrentMockupIndex={setCurrentMockupIndex}
      handleAddToCart={handleAddToCart}
      addingToCart={addingToCart}
    />
  );

  if (asPage) {
    return (
      <div className="min-h-screen bg-white px-4 py-8 text-zinc-900 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">{content}</div>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto p-6 sm:p-8">
        {content}
      </DialogContent>
    </Dialog>
  );
}