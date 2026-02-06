'use client';

import { Search, Users, Package, Sparkles, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';

type ShowroomHeroProps = {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  onServerSearch?: (q: string) => void | Promise<void>;
  isSearching: boolean;
  stats: {
    totalCreators: number;
    totalProducts: number;
    totalIpAssets: number;
  };
};

export default function ShowroomHero({
  searchQuery,
  setSearchQuery,
  onServerSearch,
  isSearching,
  stats,
}: ShowroomHeroProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 border-b border-border">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Creator Showroom
          </h1>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            Discover unique products, talented creators, and premium IP assets
          </p>

          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search products, creators, or designs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  onServerSearch &&
                  onServerSearch(searchQuery)
                }
                className="pl-12 pr-4 py-5 text-base bg-background/80 backdrop-blur-sm border-2 focus:border-primary"
              />
              {isSearching && (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-primary" />
              )}
            </div>

            {searchQuery && searchQuery.trim() && onServerSearch && (
              <div className="mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onServerSearch(searchQuery)}
                  disabled={isSearching}
                  className="gap-2"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Searching database...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Search all products in database
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto">
            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <Users className="w-5 h-5 mx-auto mb-1 text-blue-500" />
              <div className="text-xl font-bold">
                {stats?.totalCreators || 0}
              </div>
              <div className="text-xs text-muted-foreground">Creators</div>
            </Card>

            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <Package className="w-5 h-5 mx-auto mb-1 text-purple-500" />
              <div className="text-xl font-bold">
                {stats?.totalProducts || 0}
              </div>
              <div className="text-xs text-muted-foreground">Products</div>
            </Card>

            <Card className="p-3 bg-background/60 backdrop-blur-sm border-primary/20">
              <Sparkles className="w-5 h-5 mx-auto mb-1 text-pink-500" />
              <div className="text-xl font-bold">
                {stats?.totalIpAssets || 0}
              </div>
              <div className="text-xs text-muted-foreground">IP Assets</div>
            </Card>
          </div>
        </div>

        <AisleAdPlacement type="header" accentColor="#3b82f6" />
      </div>
    </div>
  );
}
