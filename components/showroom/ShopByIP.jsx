'use client';

import { useState, useMemo } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import AisleIPAssetCard from '@/components/aisle-public/AisleIPAssetCard';

const ITEMS_PER_PAGE = 12;

export default function ShopByIP({ 
  items,
  activeCategories = [],
  onCategoryToggle = (category) => {},
  onClearCategories = () => {}
}) {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  
  const isMobile = useIsMobile();

  // Categories derived from available IP assets
  const availableCategories = useMemo(() => {
    const cats = new Set();
    items.forEach(item => {
      if (item.categories) {
        item.categories.forEach(c => cats.add(c));
      }
    });
    return Array.from(cats).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategories.length === 0 || 
                             (item.categories && item.categories.some(cat => activeCategories.includes(cat)));
      
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, activeCategories]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return filteredItems.slice(start, end);
  }, [filteredItems, currentPage]);

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Filter Status */}
      <div className="bg-slate-900/50 rounded-lg p-4 border border-white/10">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
          Filter Status
        </div>
        {activeCategories.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No category filters</p>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              {activeCategories.map((val) => (
                <span key={val} className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded text-[10px] text-slate-200 border border-white/5">
                  {val}
                  <button onClick={() => onCategoryToggle(val)} className="text-slate-500 hover:text-white">✕</button>
                </span>
              ))}
            </div>
            <button onClick={onClearCategories} className="w-full py-1.5 bg-blue-500/10 text-blue-400 rounded text-[11px] font-bold uppercase">
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Category List */}
      <div className="bg-[#0f172a] rounded-lg border border-white/10 p-2">
        <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          IP Categories
        </div>
        <div className="space-y-1">
          {availableCategories.map(cat => (
            <button
              key={cat}
              onClick={() => onCategoryToggle(cat)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all ${
                activeCategories.includes(cat) ? 'bg-white text-black font-semibold' : 'hover:bg-white/5 text-gray-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6 relative px-4 md:px-0">
      
      {/* Mobile Filter Button */}
      {isMobile && (
        <button
          onClick={() => setIsFilterDrawerOpen(true)}
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-full shadow-2xl active:scale-95 transition-transform"
        >
          <Filter className="w-5 h-5" />
          <span className="text-sm font-bold uppercase">Filters {activeCategories.length > 0 && `(${activeCategories.length})`}</span>
        </button>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 flex-shrink-0 sticky top-24 self-start max-h-[calc(100vh-12rem)] overflow-y-auto pb-20 scrollbar-hide">
        <FilterContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Browse IP Assets</h2>
            <p className="text-sm text-gray-400 mt-1">License world-class designs for your products</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-lg font-medium text-white">No IP assets found</h3>
            <p className="text-slate-400 text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="pb-32">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {pageItems.map((asset) => (
                <AisleIPAssetCard key={asset.id || asset._id} asset={asset} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Drawer */}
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
                Show {filteredItems.length} Assets
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shared Pagination */}
      {totalPages > 1 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#020617] border-t border-white/10 py-4 z-20">
          <div className="container mx-auto px-6 md:ml-64 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <span className="text-gray-400">Showing {(currentPage-1)*ITEMS_PER_PAGE+1}–{Math.min(currentPage*ITEMS_PER_PAGE, filteredItems.length)} of {filteredItems.length}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={currentPage === 1} className="px-3 py-1 rounded-md border border-white/20 text-gray-200 disabled:opacity-30">Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={currentPage === totalPages} className="px-3 py-1 rounded-md border border-white/20 text-gray-200 disabled:opacity-30">Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}