"use client";

import React, { useState, useEffect, useMemo } from 'react';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';
import ShowroomHero from '@/components/showroom/ShowroomHero';

// VERBATIM CATEGORY HIERARCHY FROM SCREENSHOTS
const PILLAR_CONFIG = {
  ACCESSORIES: {
    title: "Accessories & Apparel",
    description: "Explore custom clothing, accessories, and wearable designs from our creators",
    allowedCategories: [
      "Activewear", "Fightwear", "Formalwear", "Headwear", "Patches", 
      "Phone Cases", "Purses & Tote Bags", "Schoolwear", "Streetwear", "Swimwear"
    ]
  },
  HOME: {
    title: "Home & Office",
    description: "Transform your space with unique home decor and office accessories",
    allowedCategories: [
      "Bedroom", "Kitchen", "Magnets & Stickers", "Pets", "Posters & Wall Art", "Tech"
    ]
  },
  SCHOOL: {
    title: "School & University",
    description: "Show your school spirit with custom educational merchandise",
    allowedCategories: [
      "Backpacks", "School", "Schoolwear"
    ]
  }
};

export default function ShowroomPage() {
  const [activeTab, setActiveTab] = useState('products');
  const [data, setData] = useState({ products: [], aisles: [], ipAssets: [] });
  const [loading, setLoading] = useState(true);
  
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
        const result = Array.isArray(rawData) ? rawData : [...(rawData.products || []), ...(rawData.aisles || []), ...(rawData.ipAssets || [])];

        setData({
          products: result.filter(item => item.id?.startsWith('prod_') || item.externalProductId),
          aisles: result.filter(item => item.id?.startsWith('aisle_') || item.slug),
          ipAssets: result.filter(item => item.id?.startsWith('ip_') || item.nftAssetId)
        });
      } catch (error) {
        console.error("❌ SHOWROOM_FETCH_ERROR:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchShowroomData();
  }, []);

  const sectionData = useMemo(() => {
    const filterItems = (allowed) => data.products.filter(p => 
      p.categories?.some(c => allowed.includes(c))
    );

    return {
      accessories: filterItems(PILLAR_CONFIG.ACCESSORIES.allowedCategories),
      home: filterItems(PILLAR_CONFIG.HOME.allowedCategories),
      school: filterItems(PILLAR_CONFIG.SCHOOL.allowedCategories)
    };
  }, [data.products]);

  if (loading) return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center">
      <div className="text-emerald-500 font-mono text-xs animate-pulse">ESTABLISHING_SHOWROOM_CONNECTION...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-emerald-500/30">
      <ShowroomHero stats={{ creators: 142, products: 343, ipAssets: 1054 }} />

      {/* STICKY NAV: Matches image_fa1979.jpg */}
      <div className="sticky top-0 z-50 bg-[#020617]/90 backdrop-blur-xl border-b border-white/5 py-4 mb-16">
        <div className="container mx-auto px-6 flex justify-center">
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

            {/* ORANGE BANNER: Matches image_fa6bf0.jpg */}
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

            {/* DIVIDER: Matches image_fa6c71.png */}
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
  const filtered = items.filter(p => activeFilter === 'All' || p.categories?.includes(activeFilter));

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
      <ShopByProduct items={filtered} />
    </section>
  );
}