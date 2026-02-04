"use client";

import React, { useState, useEffect, useMemo } from 'react';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';
import ShowroomHero from '@/components/showroom/ShowroomHero';
import { useSearchParams } from 'next/navigation';

// ============================================================================
// CATEGORY FILTERING & NORMALIZATION
// ============================================================================

// Helper to check if a category should be ignored
const isIgnoredCategory = (cat) => {
  if (!cat) return true;
  if (cat.includes('MFG')) return true;
  return false;
};


// Map WordPress category names to standardized names
const CATEGORY_MAPPING = {
  'Cups & Mugs': 'Drinkware',
  // All other categories use their original names
};

// Normalize product categories
function normalizeCategories(product) {
  if (!product.categories || !Array.isArray(product.categories)) {
    return [];
  }
  
  return product.categories
    .filter(cat => !isIgnoredCategory(cat))
    .map(cat => CATEGORY_MAPPING[cat] || cat)
    .filter(Boolean);
}

// ============================================================================
// PILLAR CONFIGURATION - Three Main Categories
// ============================================================================

const PILLAR_CONFIG = {
  ACCESSORIES: {
    title: "Accessories & Apparel",
    description: "Explore custom clothing, accessories, and wearable designs from our creators",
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
      'Swimwear'
    ]
  },
  HOME: {
    title: "Home & Office",
    description: "Transform your space with unique home decor and office accessories",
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
      'Tech'
    ]
  },
  SCHOOL: {
    title: "School & University",
    description: "Show your school spirit with custom educational merchandise",
    allowedCategories: [
      'Backpacks',
      'School',
      'Schoolwear'
    ]
  }
};

// Special categories that don't fit the main three pillars
const SPECIAL_CATEGORIES = {
  marketplace: ['Cash Outs', 'Creator Marketplace'],
  supplements: ['Supplements']
};

export default function ShowroomPage() {
  const [activeTab, setActiveTab] = useState('products');
  const [data, setData] = useState({ products: [], aisles: [], ipAssets: [] });
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
const activeCategory = searchParams.get('category');
  
  const [sectionFilters, setSectionFilters] = useState({
    accessories: 'All',
    home: 'All',
    school: 'All'
  });

  useEffect(() => {
  const fetchShowroomData = async () => {
    try {
      const response = await fetch('/api/showroom');
      const rawData = await response.json();
      
      console.log('📦 Raw API response:', rawData);
      console.log('📦 Is array?:', Array.isArray(rawData));
      
      // API returns a flat array, not an object
      const allItems = Array.isArray(rawData) ? rawData : [];
      
      console.log('📦 Total items:', allItems.length);
      console.log('📦 First item:', allItems[0]);

      setData({
        products: allItems.filter(item => 
          item.id?.startsWith('prod_') || 
          item.externalProductId || 
          item.legacyProductId ||
          item.source === 'wp_export'
        ),
        aisles: allItems.filter(item => 
          item.id?.startsWith('aisle_') || 
          (item.slug && !item.legacyProductId)
        ),
        ipAssets: allItems.filter(item => 
          item.id?.startsWith('ip_') || 
          item.nftAssetId
        )
      });
      
      console.log('✅ Products filtered and loaded');
      
    } catch (error) {
      console.error("❌ SHOWROOM_FETCH_ERROR:", error);
    } finally {
      setLoading(false);
    }
  };
  fetchShowroomData();
}, []);

// Sync URL category to the specific pillar filter
useEffect(() => {
  if (activeCategory) {
    // 1. Find which pillar this category belongs to
    const isAccessories = PILLAR_CONFIG.ACCESSORIES.allowedCategories.includes(activeCategory);
    const isHome = PILLAR_CONFIG.HOME.allowedCategories.includes(activeCategory);
    const isSchool = PILLAR_CONFIG.SCHOOL.allowedCategories.includes(activeCategory);

    // 2. Set the tab to products (since categories are product-based)
    setActiveTab('products');

    // 3. Update the specific section filter
    setSectionFilters(prev => ({
      ...prev,
      accessories: isAccessories ? activeCategory : prev.accessories,
      home: isHome ? activeCategory : prev.home,
      school: isSchool ? activeCategory : prev.school
    }));

    // 4. Smooth scroll to the section if found
    if (isAccessories || isHome || isSchool) {
       console.log(`🎯 Filtering Showroom for: ${activeCategory}`);
    }
  }
}, [activeCategory]);

const sectionData = useMemo(() => {
  const filterItems = (allowed, sectionKey) => data.products.filter(p => {
    const normalized = normalizeCategories(p);
    
    // Check if the product matches the pillar's hardcoded list
    const isStandardMatch = normalized.some(c => allowed.includes(c));
    
    // Check if this product is the specific one the URL is asking for
    const isUrlMatch = activeCategory && normalized.some(c => c.toLowerCase() === activeCategory.toLowerCase());

    // If we have a URL match but it's not in a standard pillar, 
    // force it into the 'accessories' section so it renders.
    if (isUrlMatch && sectionKey === 'accessories') return true;

    return isStandardMatch;
  });

  return {
    accessories: filterItems(PILLAR_CONFIG.ACCESSORIES.allowedCategories, 'accessories'),
    home: filterItems(PILLAR_CONFIG.HOME.allowedCategories, 'home'),
    school: filterItems(PILLAR_CONFIG.SCHOOL.allowedCategories, 'school')
  };
}, [data.products, activeCategory]);

  const stats = useMemo(() => {
    const productCreators = data.products.map((p) => p.creatorId || p.userId).filter(Boolean);
    const ipCreators = data.ipAssets.map((ip) => ip.ownerId).filter(Boolean);
    const uniqueCreators = new Set([...productCreators, ...ipCreators]);

    return {
      totalCreators: uniqueCreators.size,
      totalProducts: data.products.length,
      totalIpAssets: data.ipAssets.length,
    };
  }, [data.products, data.ipAssets]);

  if (loading) return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="text-emerald-500 font-mono text-xs animate-pulse">ESTABLISHING_SHOWROOM_CONNECTION...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-emerald-500/30">
<ShowroomHero
  stats={stats}
  // plus your existing props if you add search later:
  // searchQuery={searchQuery}
  // setSearchQuery={setSearchQuery}
  // onServerSearch={handleSearch}
  // isSearching={isSearching}
 />

      {/* STICKY NAV */}
<div className="sticky top-16 z-30 bg-background">        <div className="container mx-auto px-6 flex justify-center">
          <div className="inline-flex p-1 bg-[#0f172a] rounded-lg border border-white/5 shadow-2xl">
            {[
              { id: 'products', label: 'Shop by Product' },
              { id: 'aisles', label: 'Shop by Aisle' },
              { id: 'ip', label: 'Browse IP Assets' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${
                  activeTab === tab.id ? 'bg-[#1e293b] text-white shadow-lg' : 'text-gray-400 hover:text-white'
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
            
            {/* SECTION 1: ACCESSORIES & APPAREL */}
            <PillarSection 
              config={PILLAR_CONFIG.ACCESSORIES}
              items={sectionData.accessories}
              activeFilter={sectionFilters.accessories}
              setFilter={(f) => setSectionFilters(s => ({...s, accessories: f}))}
            />

            {/* ORANGE BANNER */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-400 p-12 rounded-2xl flex flex-col items-center text-center shadow-2xl">
              <h3 className="text-4xl font-extrabold text-white">Become a Creator</h3>
              <p className="text-orange-50 mt-2 text-lg">Start selling your designs today and earn revenue from every sale</p>
              <button className="mt-6 px-8 py-3 bg-[#1e293b] text-white font-bold rounded-lg flex items-center gap-2 hover:bg-black transition-all">
                Learn More 
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
              </button>
            </div>

            {/* SECTION 2: HOME & OFFICE */}
            <PillarSection 
              config={PILLAR_CONFIG.HOME}
              items={sectionData.home}
              activeFilter={sectionFilters.home}
              setFilter={(f) => setSectionFilters(s => ({...s, home: f}))}
            />

            {/* DIVIDER */}
            <div className="flex items-center gap-10 py-16 opacity-30">
              <div className="h-px flex-grow bg-white/20" />
              <span className="font-mono text-[9px] uppercase tracking-[1em] whitespace-nowrap">INDUSTRIAL_LOGISTICS_MODULE</span>
              <div className="h-px flex-grow bg-white/20" />
            </div>

            {/* SECTION 3: SCHOOL & UNIVERSITY */}
            <PillarSection 
              config={PILLAR_CONFIG.SCHOOL}
              items={sectionData.school}
              activeFilter={sectionFilters.school}
              setFilter={(f) => setSectionFilters(s => ({...s, school: f}))}
            />

          </div>
        )}

        {activeTab === 'aisles' && <ShopByAisle items={data.aisles} />}
        {activeTab === 'ip' && <ShopByIP items={data.ipAssets} />}
      </div>
    </div>
  );
}

function PillarSection({ config, items, activeFilter, setFilter }) {
  console.log('🎯 PillarSection render:', {
    title: config.title,
    activeFilter,
    totalItems: items.length
  });
  
  const filtered = items.filter(p => {
    if (activeFilter === 'All') return true;
    const normalized = normalizeCategories(p);
    
    // Debug combat sports specifically
    if (activeFilter === 'Combat Sports') {
      console.log('Combat Sports filter:', {
        product: p.title,
        categories: p.categories,
        normalized,
        includes: normalized.includes(activeFilter)
      });
    }
    
    return normalized.includes(activeFilter);
  });

  console.log('🎯 After filter:', {
    activeFilter,
    filteredCount: filtered.length
  });

  return (
    // ... rest of component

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
            activeFilter === 'All' ? 'bg-white text-black border-white' : 'bg-[#0f172a] border-white/10 text-gray-300'
          }`}
        >
          All
        </button>
        {config.allowedCategories.map(cat => (
          <button 
            key={cat} 
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold border transition-all ${
              activeFilter === cat ? 'bg-white text-black border-white' : 'bg-[#0f172a] border-white/10 text-gray-300'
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
