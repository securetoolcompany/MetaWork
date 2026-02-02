"use client";

import React, { useState, useEffect } from 'react';
import ShopByProduct from '@/components/showroom/ShopByProduct';
import ShopByAisle from '@/components/showroom/ShopByAisle';
import ShopByIP from '@/components/showroom/ShopByIP';
import ShowroomHero from '@/components/showroom/ShowroomHero';

export default function ShowroomPage() {
  const [activeTab, setActiveTab] = useState('products');
  const [data, setData] = useState({ products: [], aisles: [], ipAssets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShowroomData = async () => {
      try {
        console.log("🔍 Fetching Showroom Data...");
        const response = await fetch('/api/showroom');
        const rawData = await response.json();
        
        // Flatten data if it's an object with arrays, or use as array
        const result = Array.isArray(rawData) 
          ? rawData 
          : [...(rawData.products || []), ...(rawData.aisles || []), ...(rawData.ipAssets || [])];

        console.log("🧪 TOTAL ITEMS RETRIEVED:", result.length);

        // Filter using robust pattern matching (the "IP Pattern")
        const products = result.filter(item => 
          item.id?.startsWith('prod_') || item.externalProductId || item.catalogProductId
        );

        const aisles = result.filter(item => 
          item.id?.startsWith('aisle_') || item.slug
        );

        const ipAssets = result.filter(item => 
          item.id?.startsWith('ip_') || item.cloudinaryPublicId || item.nftAssetId
        );

        console.log("📊 PROCESSED STATE:", {
          products: products.length,
          aisles: aisles.length,
          ip: ipAssets.length
        });

        setData({ products, aisles, ipAssets });
      } catch (error) {
        console.error("❌ SHOWROOM FETCH ERROR:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchShowroomData();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="animate-pulse text-emerald-500 font-mono tracking-widest uppercase">Initializing...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Hero with live counts */}
      <ShowroomHero 
        stats={{
          creators: data.aisles.length,
          products: data.products.length,
          ipAssets: data.ipAssets.length
        }} 
      />

      <div className="container mx-auto px-6 pb-20">
        {/* Tab Navigation */}
        <div className="flex flex-col items-center mb-16">
          <div className="inline-flex p-1 bg-[#111] border border-white/5 rounded-full mb-12">
            {[
              { id: 'products', label: 'Products', count: data.products.length },
              { id: 'aisles', label: 'Creator Aisles', count: data.aisles.length },
              { id: 'ip', label: 'IP Assets', count: data.ipAssets.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-8 py-3 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeTab === tab.id 
                  ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                  : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
                <span className="ml-2 opacity-50 text-[10px]">({tab.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Grids */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeTab === 'products' && <ShopByProduct items={data.products} />}
          {activeTab === 'aisles' && <ShopByAisle items={data.aisles} />}
          {activeTab === 'ip' && <ShopByIP items={data.ipAssets} />}
        </div>
      </div>
    </div>
  );
}