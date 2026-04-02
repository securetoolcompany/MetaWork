'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { X, Filter } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import AisleProductCard from '@/components/aisle-public/AisleProductCard';

const ITEMS_PER_PAGE = 12;

const PILLAR_SECTIONS = [
  {
    id: 'accessories',
    title: 'Accessories & Apparel',
    icon: '🎽',
    categories: [
      'Accessories', 'Activewear', 'Backpacks', 'Clothing', 'Combat Sports',
      'Dresses, Skirts & Blouses', 'Embroidered Patches', 'Fightwear',
      'Fitness & Sports', 'Formalwear', 'Gym Bags', 'Gymwear', 'Headwear',
      'Hoodies', 'Jersey', 'Pants and Shorts', 'Patches', 'Phone Cases',
      'Purses & Tote Bags', 'Rash Guards', 'Schoolwear', 'Shirts', 'Shoes',
      'Sleepwear', 'Streetwear', 'Swimwear',
    ]
  },
  {
    id: 'home',
    title: 'Home & Office',
    icon: '🏠',
    categories: [
      'Bathroom', 'Bedroom', 'Blankets', 'Computers', 'Drinkware',
      'Home Decor', 'Kitchen', 'Magnets & Stickers', 'Office', 'Pets',
      'Pillows & Cases', 'Posters & Wall Art', 'Sitting Room', 'Tech',
    ]
  },
  {
    id: 'school',
    title: 'School & University',
    icon: '🎓',
    categories: ['Backpacks', 'School', 'Schoolwear']
  }
];

export default function ShopByProduct({ 
  items,
  activeCategories = [],
  onCategoryToggle = (category) => {},
  onClearCategories = () => {}
}) {
  const [page, setPage] = useState(1);
  const [expandedSections, setExpandedSections] = useState({
    accessories: false,
    home: false,
    school: false,
  });
  const gridRef = useRef(null);
  const isMobile = useIsMobile();
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const filteredItems = useMemo(() => {
    if (activeCategories.length === 0) return items;
    return items.filter(product => {
      if (!product.categories || !Array.isArray(product.categories)) return false;
      return product.categories.some(cat => activeCategories.includes(cat));
    });
  }, [items, activeCategories]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredItems.slice(start, end);
  }, [filteredItems, currentPage]);

  useEffect(() => {
    setPage(1);
  }, [activeCategories]);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const hasActiveFilters = activeCategories.length > 0;

  // Shared Filter UI Component to avoid code duplication
  const FilterContent = () => (
    <div className="space-y-6">
      {/* Filter Status Widget */}
      <div className="bg-slate-900/50 rounded-lg p-4 border border-white/10">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
          Filter Status
        </div>
        {!hasActiveFilters ? (
          <p className="text-xs text-slate-500 italic">No filters applied</p>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="text-[9px] font-medium text-slate-500 uppercase">
                Categories ({activeCategories.length})
              </div>
              <div className="flex flex-wrap gap-1">
                {activeCategories.map((val) => (
                  <span 
                    key={val} 
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded text-[10px] text-slate-200 border border-white/5"
                  >
                    {val}
                    <button onClick={() => onCategoryToggle(val)} className="text-slate-500 hover:text-white">
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-white/5 mt-2">
              <button
                onClick={onClearCategories}
                className="w-full px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded text-[11px] font-bold uppercase tracking-tight transition-all"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Category Sections */}
      {PILLAR_SECTIONS.map(section => (
        <div key={section.id} className="bg-[#0f172a] rounded-lg border border-white/10 overflow-hidden">
          <button
            onClick={() => toggleSection(section.id)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{section.icon}</span>
              <span className="text-xs font-semibold text-gray-300 uppercase tracking-wide">{section.title}</span>
            </div>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${expandedSections[section.id] ? 'rotate-180' : ''}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections[section.id] && (
            <div className="px-2 pb-2 space-y-1">
              {section.categories.map(cat => {
                const isActive = activeCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => onCategoryToggle(cat)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all ${
                      isActive ? 'bg-white text-black font-semibold' : 'hover:bg-white/5 text-gray-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6 relative px-4 md:px-0" ref={gridRef}>
      
      {/* Mobile Floating Action Button */}
      {isMobile && (
        <button
          onClick={() => setIsFilterDrawerOpen(true)}
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-full shadow-2xl active:scale-95 transition-transform"
        >
          <Filter className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-tight">
            Filters {hasActiveFilters && `(${activeCategories.length})`}
          </span>
        </button>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 flex-shrink-0 sticky top-24 self-start max-h-[calc(100vh-12rem)] overflow-y-auto pb-20 scrollbar-hide">
        <FilterContent />
      </aside>

      {/* Main Grid Area */}
      <main className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Browse Products</h2>
            <p className="text-sm text-gray-400 mt-1">Discover custom merchandise from our creator community</p>
          </div>
          <div className="bg-[#1e293b] px-3 py-1 rounded-md text-[10px] font-bold text-gray-400 border border-white/5">
            {filteredItems.length} products
          </div>
        </div>

        {filteredItems.length === 0 && hasActiveFilters ? (
          <div className="h-[calc(100vh-20rem)] flex items-center justify-center text-center">
            <div className="space-y-4">
              <div className="text-4xl">🔍</div>
              <h3 className="text-xl font-semibold">No products match your filters</h3>
              <button onClick={onClearCategories} className="mt-4 px-6 py-2 bg-emerald-500 text-white rounded-md text-sm font-semibold">
                Clear All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="pb-32">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {pageItems.map((product) => (
                <AisleProductCard key={product.id || product._id} product={product} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Drawer Overlay */}
      {isMobile && isFilterDrawerOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsFilterDrawerOpen(false)} />
          <div className="relative w-80 bg-[#020617] h-full shadow-2xl flex flex-col border-l border-white/10 animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-bold uppercase tracking-widest text-white">Filters</h2>
              </div>
              <button onClick={() => setIsFilterDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 pb-32">
              <FilterContent />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-[#020617] border-t border-white/10">
              <button onClick={() => setIsFilterDrawerOpen(false)} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold uppercase text-xs">
                Show {filteredItems.length} Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shared Pagination */}
      {totalPages > 1 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#020617] border-t border-white/10 py-4 z-20">
          <div className="container mx-auto px-6 md:ml-64 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <span className="text-gray-400">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredItems.length)} of {filteredItems.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-md border border-white/20 text-gray-200 disabled:opacity-30"
              >
                Previous
              </button>
              <div className="flex items-center gap-1">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`h-7 min-w-[1.75rem] rounded-md text-[11px] font-semibold ${i + 1 === currentPage ? 'bg-white text-black' : 'text-gray-300 hover:bg-white/10'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-md border border-white/20 text-gray-200 disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}