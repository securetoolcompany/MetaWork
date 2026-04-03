'use client';

import { useState, useMemo } from 'react';
import { X, Filter } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import CreatorCard from './CreatorCard';

const ITEMS_PER_PAGE = 12;

const AISLE_FILTER_GROUPS = [
  {
    id: 'audience',
    title: 'Audience / Theme',
    icon: '👥',
    options: [
      'Kids & Family',
      'Sports & Combat Sports',
      'Music & Entertainment',
      'Esports & Gaming',
      'Nature & Wildlife',
      'Sci‑Fi & Fantasy',
      'Spiritual & Mythology',
      'Corporate & Professional',
    ],
  },
  {
    id: 'style',
    title: 'Art Style',
    icon: '🎨',
    options: [
      'Anime & Manga',
      'Graffiti & Street Art',
      'Comic / Graphic Novel',
      'Minimalist',
      'Abstract & Geometric',
      'Retro & Vintage',
      'Cyberpunk & Futuristic',
      'Realistic',
      'Cartoon & Kawaii',
      'Surreal & Dreamlike',
      'Pop Art',
      'Typography & Lettering',
      'Photography',
    ],
  },
  {
    id: 'medium',
    title: 'Medium / Technique',
    icon: '🧪',
    options: [
      'Digital Illustration',
      'Vector Art',
      'Pixel Art',
      '3D / CGI',
      'Watercolor',
      'Ink & Line Art',
      'Acrylic / Oil Painting',
      'Mixed Media / Collage',
      'Pencil / Sketch',
      'Printmaking / Screenprint',
      'Photography',
    ],
  },
  {
    id: 'useCase',
    title: 'Use Case / Service',
    icon: '🧩',
    options: [
      'Logo & Brand Assets',
      'Mascots & Characters',
      'Twitch & Stream Overlays',
      'Social Media Content Packs',
      'Merch‑Ready Designs',
      'Commission Slots',
      'Corporate Illustration',
      'Album & Cover Art',
      'Book & Editorial Illustration',
      'Icons & UI Assets',
      'Backgrounds & Environments',
      'Photography Packs',
    ],
  },
];

export default function ShopByAisle({
  items,
  filters,
  onToggleFilter,
  onClearAll,
}) {
  const [page, setPage] = useState(1);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({
    audience: false,
    style: false,
    medium: false,
    useCase: false,
  });

  const isMobile = useIsMobile();

  const hasActiveFilters =
    filters.audience.length ||
    filters.style.length ||
    filters.medium.length ||
    filters.useCase.length;

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return items.slice(start, end);
  }, [items, currentPage]);

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Unified Active Filters Widget */}
      <div className="bg-slate-900/50 rounded-lg p-4 border border-white/10">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
          Filter Status
        </div>

        {!hasActiveFilters ? (
          <p className="text-xs text-slate-500 italic">No filters applied</p>
        ) : (
          <div className="space-y-3">
            {Object.keys(filters).map((groupId) => {
              const activeValues = filters[groupId];
              if (!activeValues?.length) return null;

              return (
                <div key={groupId} className="space-y-1">
                  <div className="text-[9px] font-medium text-slate-500 uppercase">
                    {groupId.replace(/([A-Z])/g, ' $1')} ({activeValues.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {activeValues.map((val) => (
                      <span 
                        key={`${groupId}-${val}`} 
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 rounded text-[10px] text-slate-200 border border-white/5"
                      >
                        {val}
                        <button
                          onClick={() => onToggleFilter(groupId, val)}
                          className="text-slate-500 hover:text-white"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="pt-2 border-t border-white/5 mt-2">
              <button
                onClick={onClearAll}
                className="w-full px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded text-[11px] font-bold uppercase tracking-tight transition-all"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter groups */}
      {AISLE_FILTER_GROUPS.map((group) => (
        <div
          key={group.id}
          className="bg-[#0f172a] rounded-lg border border-white/10 overflow-hidden"
        >
          <button
            onClick={() => toggleGroup(group.id)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{group.icon}</span>
              <span className="text-xs font-semibold text-gray-300 uppercase tracking-wide">
                {group.title}
              </span>
            </div>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${
                expandedGroups[group.id] ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expandedGroups[group.id] && (
            <div className="px-2 pb-2 space-y-1">
              {group.options.map((opt) => {
                const isActive = filters[group.id].includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => onToggleFilter(group.id, opt)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all ${
                      isActive ? 'bg-white text-black font-semibold' : 'hover:bg-white/5 text-gray-300'
                    }`}
                  >
                    {opt}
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
    <div className="flex flex-col md:flex-row gap-6 relative px-4 md:px-0">
      
      {/* Mobile Floating Action Button */}
      {isMobile && (
        <button
          onClick={() => setIsFilterDrawerOpen(true)}
          className="fixed bottom-24 right-6 z-50 flex items-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-full shadow-2xl active:scale-95 transition-transform"
        >
          <Filter className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-tight">
            Filters {hasActiveFilters > 0 && `(${Object.values(filters).flat().length})`}
          </span>
        </button>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:block w-64 flex-shrink-0 sticky top-24 self-start max-h-[calc(100vh-12rem)] overflow-y-auto pb-20 scrollbar-hide">
        <FilterContent />
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Browse Aisles</h2>
            <p className="text-sm text-gray-400 mt-1">
              Explore curated collections by audience, style, medium, and use case
            </p>
          </div>
          <div className="bg-[#1e293b] px-3 py-1 rounded-md text-[10px] font-bold text-gray-400 border border-white/5 whitespace-nowrap">
            {items.length} aisles
          </div>
        </div>

        {items.length === 0 && hasActiveFilters ? (
          <div className="h-[calc(100vh-20rem)] flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="text-4xl">🔍</div>
              <h3 className="text-xl font-semibold">No aisles match your filters</h3>
              <button
                onClick={onClearAll}
                className="mt-4 px-6 py-2 bg-emerald-500 text-white rounded-md text-sm font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="pb-32">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {pageItems.map((aisle) => (
                <CreatorCard 
                  key={aisle.id || aisle._id} 
                  creator={aisle} 
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* MOBILE DRAWER OVERLAY */}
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
                Show {items.length} Aisles
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="fixed bottom-0 left-0 right-0 bg-[#020617] border-t border-white/10 py-4 z-20">
          <div className="container mx-auto px-6 md:ml-64 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <span className="text-gray-400">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, items.length)} of {items.length}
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
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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
        </div>
      )}
    </div>
  );
}