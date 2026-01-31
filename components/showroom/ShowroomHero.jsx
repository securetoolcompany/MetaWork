'use client';

import { useState, useEffect } from 'react';
import { Search, Users, Package, DollarSign } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';

export default function ShowroomHero({ searchQuery, setSearchQuery }) {
  const [stats, setStats] = useState({
    totalCreators: 0,
    totalProducts: 0,
    totalSales: 0
  });

  // Fetch stats from API
  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch('/api/showroom');
        const data = await response.json();
        
        if (data.success) {
          setStats({
            totalCreators: data.creators?.length || 0,
            totalProducts: data.products?.length || 0,
            totalSales: data.products?.reduce((sum, p) => sum + (p.salesCount || 0), 0) || 0
          });
        }
      } catch (err) {
        console.error('Error fetching showroom stats:', err);
      }
    }
    
    fetchStats();
  }, []);

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 border-b border-border">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Creator Showroom
          </h1>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            Discover unique products from talented creators worldwide
          </p>

          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search products or creators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-5 text-base bg-background/80 backdrop-blur-sm border-2 focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto">
            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <Users className="w-5 h-5 mx-auto mb-1 text-blue-500" />
              <div className="text-xl font-bold">{stats.totalCreators}</div>
              <div className="text-xs text-muted-foreground">Creators</div>
            </Card>
            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <Package className="w-5 h-5 mx-auto mb-1 text-purple-500" />
              <div className="text-xl font-bold">{stats.totalProducts}</div>
              <div className="text-xs text-muted-foreground">Products</div>
            </Card>
            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <DollarSign className="w-5 h-5 mx-auto mb-1 text-green-500" />
              <div className="text-xl font-bold">{stats.totalSales}</div>
              <div className="text-xs text-muted-foreground">Sales</div>
            </Card>
          </div>
        </div>

        <AisleAdPlacement type="header" accentColor="#3b82f6" />
      </div>
    </div>
  );
}
