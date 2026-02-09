'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';
import ShowroomHero from '@/components/showroom/ShowroomHero';

// === helpers and config (copied from old page.js) ===



const isIgnoredCategory = (cat) => {
  if (!cat) return true;
  if (cat.includes('MFG')) return true;
  return false;
};

const CATEGORY_MAPPING = {
  'Cups & Mugs': 'Drinkware',
};

function normalizeCategories(product) {
  if (!product.categories || !Array.isArray(product.categories)) {
    return [];
  }

  return product.categories
    .filter((cat) => !isIgnoredCategory(cat))
    .map((cat) => CATEGORY_MAPPING[cat] || cat)
    .filter(Boolean);
}

const PILLAR_CONFIG = {
  
  ACCESSORIES: {
    title: 'Accessories & Apparel',
    description:
      'Explore custom clothing, accessories, and wearable designs from our creators',
    allowedCategories: [
      'Accessories',
      'Activewear',
      'Backpacks',
      'Clothing',
      'Combat Sports',
      'Dresses, Skirts & Blouses',
      'Embroidered Patches',
      'Fightwear',
      'Fitness & Sports',
      'Formalwear',
      'Gym Bags',
      'Gymwear',
      'Headwear',
      'Hoodies',
      'Jersey',
      'Pants and Shorts',
      'Patches',
      'Phone Cases',
      'Purses & Tote Bags',
      'Rash Guards',
      'Schoolwear',
      'Shirts',
      'Shoes',
      'Sleepwear',
      'Streetwear',
      'Swimwear',
    ],
  },
  HOME: {
    title: 'Home & Office',
    description:
      'Transform your space with unique home decor and office accessories',
    allowedCategories: [
      'Bathroom',
      'Bedroom',
      'Blankets',
      'Computers',
      'Drinkware',
      'Home Decor',
      'Kitchen',
      'Magnets & Stickers',
      'Office',
      'Pets',
      'Pillows & Cases',
      'Posters & Wall Art',
      'Sitting Room',
      'Tech',
    ],
  },
  SCHOOL: {
    title: 'School & University',
    description:
      'Show your school spirit with custom educational merchandise',
    allowedCategories: ['Backpacks', 'School', 'Schoolwear'],
  },
};

// ===== IP ASSET CATEGORIES & FILTERS =====
const IP_CATEGORIES = [
  { value: 'anime-cartoons', label: 'Anime & Cartoons', icon: '🎨' },
  { value: 'combat-sports', label: 'Combat Sports', icon: '🥊' },
  { value: 'clubs-organizations', label: 'Clubs & Organizations', icon: '🏢' },
  { value: 'photography', label: 'Photography', icon: '📸' },
  { value: 'nature', label: 'Nature', icon: '🌿' },
  { value: 'wildlife', label: 'Wildlife', icon: '🦁' },
  { value: 'water', label: 'Water', icon: '🌊' },
  { value: 'people', label: 'People', icon: '👥' },
  { value: 'landscapes', label: 'Landscapes', icon: '🏞️' },
  { value: 'urban', label: 'Urban', icon: '🌆' },
  { value: 'mountains-hills', label: 'Mountains & Hills', icon: '⛰️' },
  { value: 'animals', label: 'Animals', icon: '🐾' },
  { value: 'plants', label: 'Plants', icon: '🌱' },
  { value: 'drawings-paintings', label: 'Drawings & Paintings', icon: '🖼️' },
];

// Extract unique categories and tags from IP assets
function extractIPFilters(ipAssets) {
  const categories = new Set();
  const tags = new Set();
  
  ipAssets.forEach(asset => {
    // Handle category (can be string or comma-separated)
    if (asset.category) {
      const cats = typeof asset.category === 'string' 
        ? asset.category.split(',').map(c => c.trim()) 
        : Array.isArray(asset.category) 
          ? asset.category 
          : [asset.category];
      cats.forEach(c => c && categories.add(c));
    }
    
    // Handle tags (array or comma-separated string)
    if (asset.tags) {
      const assetTags = Array.isArray(asset.tags)
        ? asset.tags
        : typeof asset.tags === 'string'
          ? asset.tags.split(',').map(t => t.trim())
          : [];
      assetTags.forEach(t => t && tags.add(t.toLowerCase()));
    }
  });
  
  return {
    categories: Array.from(categories),
    tags: Array.from(tags)
  };
}


function PillarSection({ config, items, activeFilter, setFilter }) {
  const filtered = items.filter((p) => {
    if (activeFilter === 'All') return true;
    const normalized = normalizeCategories(p);
    return normalized.includes(activeFilter);
  });

  return (
    <section>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{config.title}</h2>
          <p className="text-gray-400 mt-1">{config.description}</p>
        </div>
        <div className="bg-[#1e293b] px-3 py-1 rounded-md text-[10px] font-bold text-gray-400 border border-white/5">
          {items.length} items
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-10">
        <button
          onClick={() => setFilter('All')}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold border transition-all ${
            activeFilter === 'All'
              ? 'bg-white text-black border-white'
              : 'bg-[#0f172a] border-white/10 text-gray-300'
          }`}
        >
          All
        </button>
        {config.allowedCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold border transition-all ${
              activeFilter === cat
                ? 'bg-white text-black border-white'
                : 'bg-[#0f172a] border-white/10 text-gray-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <ShopByProduct key={activeFilter} items={filtered} />
    </section>
  );
}

// === main client component ===

const TABS = [
  { id: 'products', label: 'Shop by Product' },
  { id: 'aisles', label: 'Shop by Aisle' },
  { id: 'ip', label: 'Shop by IP Assets' },
] as const;

export default function ShowroomClient() {
    console.log('SHOWROOM_CLIENT_MOUNT');
  const [activeTab, setActiveTab] = useState<'products' | 'aisles' | 'ip'>(
    'products'
  );
  const [data, setData] = useState({
    products: [] as any[],
    aisles: [] as any[],
    ipAssets: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (q: string) => {
    setIsSearching(true);
    try {
      // TODO: implement search logic
    } finally {
      setIsSearching(false);
    }
  };

  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  const [sectionFilters, setSectionFilters] = useState({
    accessories: 'All',
    home: 'All',
    school: 'All',
  });

  // IP Asset filters
  const [ipFilters, setIpFilters] = useState({
    activeCategories: [], // Changed to array
    activeTag: [],
  });


  useEffect(() => {
    const fetchShowroomData = async () => {
      try {
        const response = await fetch('/api/showroom');
        const rawData = await response.json();

        const allItems = Array.isArray(rawData) ? rawData : [];

        setData({
          products: allItems.filter(
            (item) =>
              item.id?.startsWith('prod_') ||
              item.externalProductId ||
              item.legacyProductId ||
              item.source === 'wp_export'
          ),
          aisles: allItems.filter(
            (item) =>
              item.id?.startsWith('aisle_') ||
              (item.slug && !item.legacyProductId)
          ),
          ipAssets: allItems.filter(
            (item) => item.id?.startsWith('ip_') || item.nftAssetId
          ),
        });
      } catch (error) {
        console.error('❌ SHOWROOM_FETCH_ERROR:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchShowroomData();
  }, []);

  useEffect(() => {
    if (activeCategory) {
      const isAccessories =
        PILLAR_CONFIG.ACCESSORIES.allowedCategories.includes(activeCategory);
      const isHome =
        PILLAR_CONFIG.HOME.allowedCategories.includes(activeCategory);
      const isSchool =
        PILLAR_CONFIG.SCHOOL.allowedCategories.includes(activeCategory);

      setActiveTab('products');

      setSectionFilters((prev) => ({
        ...prev,
        accessories: isAccessories ? activeCategory : prev.accessories,
        home: isHome ? activeCategory : prev.home,
        school: isSchool ? activeCategory : prev.school,
      }));

      if (isAccessories || isHome || isSchool) {
        console.log(`🎯 Filtering Showroom for: ${activeCategory}`);
      }
    }
  }, [activeCategory]);

  const sectionData = useMemo(() => {
    const filterItems = (allowed, sectionKey) =>
      data.products.filter((p) => {
        const normalized = normalizeCategories(p);
        const isStandardMatch = normalized.some((c) => allowed.includes(c));
        const isUrlMatch =
          activeCategory &&
          normalized.some(
            (c) => c.toLowerCase() === activeCategory.toLowerCase()
          );

        if (isUrlMatch && sectionKey === 'accessories') return true;

        return isStandardMatch;
      });

    return {
      accessories: filterItems(
        PILLAR_CONFIG.ACCESSORIES.allowedCategories,
        'accessories'
      ),
      home: filterItems(PILLAR_CONFIG.HOME.allowedCategories, 'home'),
      school: filterItems(PILLAR_CONFIG.SCHOOL.allowedCategories, 'school'),
    };
  }, [data.products, activeCategory]);

    // Compute available IP filters and filtered IP assets
  const ipData = useMemo(() => {
    const filters = extractIPFilters(data.ipAssets);

        // DEBUG: Log what we found
    console.log('🔍 IP Assets Debug:', {
      totalAssets: data.ipAssets.length,
      sampleAsset: data.ipAssets[0],
      extractedCategories: filters.categories,
      extractedTags: filters.tags
    });
    
    // Filter IP assets based on active filters
    const filteredAssets = data.ipAssets.filter(asset => {
      // Category filter - check if asset matches ANY selected category
      if (ipFilters.activeCategories.length > 0) {
        const assetCategories = typeof asset.category === 'string'
          ? asset.category.split(',').map(c => c.trim())
          : Array.isArray(asset.category)
            ? asset.category
            : [];
        
        // Asset must have at least one of the selected categories
        const hasMatch = ipFilters.activeCategories.some(selectedCat => 
          assetCategories.includes(selectedCat)
        );
        
        if (!hasMatch) {
          return false;
        }
      }

      
            // Tag filter - check if asset matches ANY selected tag
      if (ipFilters.activeTag.length > 0) {
        const assetTags = Array.isArray(asset.tags)
          ? asset.tags
          : typeof asset.tags === 'string'
            ? asset.tags.split(',').map(t => t.trim())
            : [];
        
        const normalizedTags = assetTags.map(t => 
          typeof t === 'string' ? t.toLowerCase().trim() : ''
        ).filter(Boolean);
        
        // Asset must have at least one of the selected tags
        const hasMatch = ipFilters.activeTag.some(selectedTag => 
          normalizedTags.includes(selectedTag.toLowerCase().trim())
        );
        
        if (!hasMatch) {
          return false;
        }
      }
      
      return true;
    });
    
    console.log('🔍 Filtering Result:', {
      activeCategories: ipFilters.activeCategories,
      activeTag: ipFilters.activeTag,
      totalAssets: data.ipAssets.length,
      filteredCount: filteredAssets.length
    });

    return {
      availableCategories: filters.categories,
      availableTags: filters.tags,
      filteredAssets: filteredAssets,
    };
  }, [data.ipAssets, ipFilters]);



  const stats = useMemo(() => {
    const productCreators = data.products
      .map((p) => p.creatorId || p.userId)
      .filter(Boolean);
    const ipCreators = data.ipAssets
      .map((ip) => ip.ownerId)
      .filter(Boolean);
    const uniqueCreators = new Set([...productCreators, ...ipCreators]);

    return {
      totalCreators: uniqueCreators.size,
      totalProducts: data.products.length,
      totalIpAssets: data.ipAssets.length,
    };
  }, [data.products, data.ipAssets]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="text-emerald-500 font-mono text-xs animate-pulse">
          ESTABLISHING_SHOWROOM_CONNECTION...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-emerald-500/30">
        <ShowroomHero
    stats={stats}
    searchQuery={searchQuery}
    setSearchQuery={setSearchQuery}
    onServerSearch={handleSearch}
    isSearching={isSearching}
  />

      {/* STICKY NAV */}
<div className="sticky top-16 z-30 bg-background">
  <div className="container mx-auto px-6 flex justify-center">
    <div className="inline-flex p-1 bg-[#0f172a] rounded-lg border border-white/5 shadow-2xl">
  {TABS.map((tab) => (
    <button
      key={tab.id}
      onClick={() => setActiveTab(tab.id)}
      className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${
        activeTab === tab.id
          ? 'bg-[#1e293b] text-white shadow-lg'
          : 'text-gray-400 hover:text-white'
      }`}
    >
      {tab.label}
    </button>
  ))}
</div>

  </div>
</div>


      <div className="container mx-auto px-6 pb-32">
        {activeTab === 'products' && (
          <div className="space-y-32">
            <PillarSection
              config={PILLAR_CONFIG.ACCESSORIES}
              items={sectionData.accessories}
              activeFilter={sectionFilters.accessories}
              setFilter={(f) =>
                setSectionFilters((s) => ({ ...s, accessories: f }))
              }
            />

            <div className="bg-gradient-to-r from-orange-500 to-orange-400 p-12 rounded-2xl flex flex-col items-center text-center shadow-2xl">
              <h3 className="text-4xl font-extrabold text-white">
                Become a Creator
              </h3>
              <p className="text-orange-50 mt-2 text-lg">
                Start selling your designs today and earn revenue from every
                sale
              </p>
              <button className="mt-6 px-8 py-3 bg-[#1e293b] text-white font-bold rounded-lg flex items-center gap-2 hover:bg-black transition-all">
                Learn More
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </button>
            </div>

            <PillarSection
              config={PILLAR_CONFIG.HOME}
              items={sectionData.home}
              activeFilter={sectionFilters.home}
              setFilter={(f) =>
                setSectionFilters((s) => ({ ...s, home: f }))
              }
            />

            <div className="flex items-center gap-10 py-16 opacity-30">
              <div className="h-px flex-grow bg-white/20" />
              <span className="font-mono text-[9px] uppercase tracking-[1em] whitespace-nowrap">
                INDUSTRIAL_LOGISTICS_MODULE
              </span>
              <div className="h-px flex-grow bg-white/20" />
            </div>

            <PillarSection
              config={PILLAR_CONFIG.SCHOOL}
              items={sectionData.school}
              activeFilter={sectionFilters.school}
              setFilter={(f) =>
                setSectionFilters((s) => ({ ...s, school: f }))
              }
            />
          </div>
        )}

                {activeTab === 'ip' && (
          <ShopByIP 
            items={ipData.filteredAssets}
            categories={IP_CATEGORIES}
            availableCategories={ipData.availableCategories}
            availableTags={ipData.availableTags}
            activeCategories={ipFilters.activeCategories}
            activeTags={ipFilters.activeTag}
            onCategoryToggle={(category) => 
              setIpFilters(prev => ({
                ...prev,
                activeCategories: prev.activeCategories.includes(category)
                  ? prev.activeCategories.filter(c => c !== category)
                  : [...prev.activeCategories, category]
              }))
            }
            onClearCategories={() =>
              setIpFilters(prev => ({ ...prev, activeCategories: [] }))
            }
            onTagToggle={(tag) => 
              setIpFilters(prev => ({
                ...prev,
                activeTag: prev.activeTag.includes(tag)
                  ? prev.activeTag.filter(t => t !== tag)
                  : [...prev.activeTag, tag]
              }))
            }
            onClearTags={() =>
              setIpFilters(prev => ({ ...prev, activeTag: [] }))
            }
          />
        )}



      </div>
    </div>
  );
}
