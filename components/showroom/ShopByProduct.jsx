'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useProductDialog } from '@/app/providers/ProductDialogProvider';

const ITEMS_PER_PAGE = 12; // 4 cols x 3 rows

export default function ShopByProduct({ items }) {
  const { openProduct } = useProductDialog();
  const [page, setPage] = useState(1);
  const gridRef = useRef(null);


  const visibleItems = useMemo(
    () => (items?.filter((product) => product.isVisible === true) || []),
    [items]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(visibleItems.length / ITEMS_PER_PAGE)
  );

  // Clamp page if filters change and current page is now out of range
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return visibleItems.slice(start, end);
  }, [visibleItems, currentPage]);

  useEffect(() => {
    if (!gridRef.current) return;
    gridRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, [page]);

  if (!visibleItems.length) {
    return (
      <div className="text-sm text-gray-400">
        No products currently available.
      </div>
    );
  }

  return (
    <div className="space-y-6 scroll-mt-16" ref={gridRef}>
      {/* Grid: 4 columns on desktop, 12 items max per page */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {pageItems.map((product) => (
          <div
            key={product.id || product._id?.toString()}
            onClick={() =>
              openProduct(product.id || product._id?.toString())
            }
            className="bg-[#111] rounded-2xl overflow-hidden border border-white/5 flex flex-col h-full hover:border-emerald-500/30 transition-all cursor-pointer"
          >
            {/* Image */}
            <div className="relative w-full pt-[100%] overflow-hidden">
              <img
                src={
                  product.thumbnailUrl ||
                  product.mockupImages?.[0] ||
                  product.imageUrl
                }
                alt={product.title || product.name}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.opacity = '0';
                }}
              />
              {product.compareAtPrice > product.price && (
                <div className="absolute top-3 left-3 bg-emerald-500 text-black text-[10px] font-bold px-2 py-1 rounded-full">
                  SPECIAL OFFER
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col gap-2 flex-1">
              <h3 className="text-sm font-semibold line-clamp-2">
                {product.title || product.name}
              </h3>
              <p className="text-xs text-gray-400 line-clamp-2">
                {product.description || 'Premium quality MetaWork gear.'}
              </p>

              <div className="mt-auto flex items-center justify-between text-xs pt-2">
                <span className="font-bold text-emerald-400">
                  ${product.price}
                </span>
                <span className="px-2 py-1 rounded-full bg-white/5 text-[10px] uppercase tracking-wide">
                  {product.catalogProductName?.split('|')[0] || 'Apparel'}
                </span>
              </div>
                <div className="mt-3">
    <div className="mt-3">
<div
  className="w-full text-[18px] font-bold py-2 rounded-md bg-emerald-500 text-white text-center"
>
  Details &amp; Ordering
</div>
</div>


  </div>

            </div>
          </div>
        ))}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 text-xs">
          <span className="text-gray-400">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}
            {'–'}
            {Math.min(currentPage * ITEMS_PER_PAGE, visibleItems.length)} of{' '}
            {visibleItems.length}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-md border text-[11px] font-semibold transition-all ${
                currentPage === 1
                  ? 'border-white/10 text-gray-500 cursor-not-allowed'
                  : 'border-white/20 text-gray-200 hover:border-white hover:bg-white/5'
              }`}
            >
              Previous
            </button>

            <div className="flex items-center gap-1">
              {[...Array(totalPages)].map((_, i) => {
                const pageNumber = i + 1;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    className={`h-7 min-w-[1.75rem] px-2 rounded-md text-[11px] font-semibold transition-all ${
                      pageNumber === currentPage
                        ? 'bg-white text-black'
                        : 'text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-md border text-[11px] font-semibold transition-all ${
                currentPage === totalPages
                  ? 'border-white/10 text-gray-500 cursor-not-allowed'
                  : 'border-white/20 text-gray-200 hover:border-white hover:bg-white/5'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
