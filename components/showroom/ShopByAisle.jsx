'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import CreatorCard from '@/components/showroom/CreatorCard';
import CreatorProfileDialog from '@/components/showroom/CreatorProfileDialog';
import AisleAdPlacement from '@/components/aisle-public/AisleAdPlacement';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as LucideIcons from 'lucide-react';
import { 
  Filter, 
  Star, 
  Loader2, 
  TrendingUp, 
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  Search,
  SlidersHorizontal,
  Sparkles,
  Crown,
  Package
} from 'lucide-react';

// Dynamic icon component
const DynamicIcon = ({ name, ...props }) => {
  const Icon = LucideIcons[name] || LucideIcons.HelpCircle;
  return <Icon {...props} />;
};

// Featured Creator Carousel Card
function FeaturedCreatorCard({ creator, onClick }) {
  const [imgError, setImgError] = useState(false);
  const router = useRouter();
  
  const bannerUrl = creator.banner || creator.bannerUrl;
  const avatarUrl = creator.avatar || creator.avatarUrl;
  const creatorName = creator.name || creator.username || 'Creator';
  
  return (
    <div 
      className="relative h-[400px] rounded-2xl overflow-hidden cursor-pointer group"
      onClick={() => onClick(creator)}
    >
      {/* Background */}
      {bannerUrl && !imgError ? (
        <Image
          src={bannerUrl}
          alt={creatorName}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
          onError={() => setImgError(true)}
          unoptimized
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/60 via-purple-600/50 to-blue-600/60" />
      )}
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      
      {/* Featured Badge */}
      <Badge className="absolute top-4 left-4 bg-amber-500 text-black border-0 shadow-lg">
        <Star className="w-3 h-3 mr-1 fill-current" />
        Featured Creator
      </Badge>
      
      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-end gap-4">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full border-4 border-white/20 overflow-hidden bg-muted flex-shrink-0">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={creatorName}
                width={80}
                height={80}
                className="object-cover w-full h-full"
                unoptimized
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-purple-600">
                <span className="text-2xl font-bold text-white">
                  {creatorName[0]?.toUpperCase()}
                </span>
              </div>
            )}
          </div>
          
          {/* Info */}
          <div className="flex-1 text-white">
            <h3 className="text-2xl font-bold mb-1">{creatorName}</h3>
            {creator.bio && (
              <p className="text-white/80 line-clamp-2 mb-3">{creator.bio}</p>
            )}
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <Package className="w-4 h-4" />
                {creator.stats?.totalProducts || 0} Products
              </span>
              <span className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                {creator.stats?.totalSales || 0} Sales
              </span>
            </div>
          </div>
          
          {/* CTA */}
          <Button 
            className="bg-white text-black hover:bg-white/90 shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/aisle/${creator.username || creator.id}`);
            }}
          >
            Visit Aisle
          </Button>
        </div>
      </div>
    </div>
  );
}

// Category Filter Chip
function FilterChip({ category, active, onClick, count }) {
  const Icon = category.iconName ? LucideIcons[category.iconName] : null;
  
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
        ${active 
          ? 'bg-primary text-primary-foreground shadow-lg scale-105' 
          : 'bg-muted hover:bg-muted/80 text-foreground'
        }
      `}
      style={active && category.color ? { backgroundColor: category.color } : {}}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span>{category.name}</span>
      {count !== undefined && (
        <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">
          {count}
        </Badge>
      )}
    </button>
  );
}

export default function ShopByAisle({ 
  searchQuery: externalSearchQuery, 
  creators: passedCreators, 
  creatorCategories: passedCategories,
  loading: passedLoading 
}) {
  const router = useRouter();
  
  // State
  const [selectedArtStyles, setSelectedArtStyles] = useState([]);
  const [selectedMediums, setSelectedMediums] = useState([]);
  const [selectedCommercial, setSelectedCommercial] = useState([]);
  const [sortBy, setSortBy] = useState('trending');
  const [showFilters, setShowFilters] = useState(false);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [displayCount, setDisplayCount] = useState(12);
  const [internalSearch, setInternalSearch] = useState('');

  // Memoize passed data to prevent unnecessary re-renders
  const creators = useMemo(() => passedCreators || [], [passedCreators]);
  const loading = passedLoading ?? false;
  
  // Categories from API or defaults
  const categories = useMemo(() => passedCategories || {
    art_styles: [
      { name: 'Anime & Manga', slug: 'anime', iconName: 'Sparkles', color: '#FF1493' },
      { name: 'Graffiti', slug: 'graffiti', iconName: 'Spray', color: '#FF6B35' },
      { name: 'Realism', slug: 'realism', iconName: 'Eye', color: '#4A5568' },
      { name: 'Abstract', slug: 'abstract', iconName: 'Shapes', color: '#9333EA' },
      { name: 'Pop Art', slug: 'pop-art', iconName: 'Zap', color: '#FFEB3B' },
      { name: 'Fantasy', slug: 'fantasy', iconName: 'Wand2', color: '#7C3AED' }
    ],
    mediums: [
      { name: 'Digital Art', slug: 'digital', iconName: 'Monitor', color: '#3B82F6' },
      { name: 'Traditional', slug: 'traditional', iconName: 'Brush', color: '#8B4513' },
      { name: 'Photography', slug: 'photography', iconName: 'Camera', color: '#607D8B' },
      { name: '3D Design', slug: '3d', iconName: 'Box', color: '#9C27B0' }
    ],
    commercial: [
      { name: 'Logo Design', slug: 'logo-design', iconName: 'Badge', color: '#10B981' },
      { name: 'Illustration', slug: 'illustration', iconName: 'Pen', color: '#F59E0B' },
      { name: 'Character Design', slug: 'character-design', iconName: 'User', color: '#EC4899' }
    ]
  }, [passedCategories]);

  // Search query (combine external and internal)
  const searchQuery = externalSearchQuery || internalSearch;

  // Featured creators
  const featuredCreators = useMemo(() => 
    creators.filter(c => 
      c.stats?.featured || 
      c.membershipTier === 'premium' || 
      c.membershipTier === 'pro'
    ).slice(0, 5),
    [creators]
  );

  // Trending creators
  const trendingCreators = useMemo(() => 
    creators.filter(c => c.stats?.trending).slice(0, 6),
    [creators]
  );

  // Filter and sort creators
  const filteredCreators = useMemo(() => {
    let filtered = [...creators];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => {
        const name = (c.name || c.username || '').toLowerCase();
        const bio = (c.bio || '').toLowerCase();
        return name.includes(query) || bio.includes(query);
      });
    }

    // Art style filter (simulated - would need actual data in production)
    // For now, filtering is disabled since creators don't have category assignments yet

    // Sort
    if (sortBy === 'trending') {
      filtered.sort((a, b) => {
        if (a.stats?.trending && !b.stats?.trending) return -1;
        if (!a.stats?.trending && b.stats?.trending) return 1;
        return (b.stats?.totalSales || 0) - (a.stats?.totalSales || 0);
      });
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'most-products') {
      filtered.sort((a, b) => (b.stats?.totalProducts || 0) - (a.stats?.totalProducts || 0));
    } else if (sortBy === 'top-rated') {
      filtered.sort((a, b) => (b.stats?.totalSales || 0) - (a.stats?.totalSales || 0));
    } else if (sortBy === 'a-z') {
      filtered.sort((a, b) => (a.name || a.username || '').localeCompare(b.name || b.username || ''));
    }

    return filtered;
  }, [creators, searchQuery, sortBy, selectedArtStyles, selectedMediums, selectedCommercial]);

  // Toggle filter selection
  const toggleFilter = (slug, type) => {
    const setters = {
      art_style: setSelectedArtStyles,
      medium: setSelectedMediums,
      commercial: setSelectedCommercial
    };
    const setter = setters[type];
    if (setter) {
      setter(prev => 
        prev.includes(slug) 
          ? prev.filter(s => s !== slug) 
          : [...prev, slug]
      );
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSelectedArtStyles([]);
    setSelectedMediums([]);
    setSelectedCommercial([]);
  };

  // Has active filters
  const hasActiveFilters = selectedArtStyles.length > 0 || selectedMediums.length > 0 || selectedCommercial.length > 0;

  // Featured carousel navigation
  const nextFeatured = () => {
    setFeaturedIndex(prev => (prev + 1) % featuredCreators.length);
  };
  const prevFeatured = () => {
    setFeaturedIndex(prev => (prev - 1 + featuredCreators.length) % featuredCreators.length);
  };

  // Auto-advance featured carousel
  useEffect(() => {
    if (featuredCreators.length <= 1) return;
    const interval = setInterval(nextFeatured, 6000);
    return () => clearInterval(interval);
  }, [featuredCreators.length]);

  // Load more
  const loadMore = () => {
    setDisplayCount(prev => prev + 12);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading creators...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Featured Creators Section */}
      {featuredCreators.length > 0 && (
        <section className="relative">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20">
                <Crown className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Featured Creators</h2>
                <p className="text-sm text-muted-foreground">Handpicked talent from our community</p>
              </div>
            </div>
            
            {/* Carousel Navigation */}
            {featuredCreators.length > 1 && (
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-full"
                  onClick={prevFeatured}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <div className="flex gap-1">
                  {featuredCreators.map((_, idx) => (
                    <button
                      key={idx}
                      className={`w-2 h-2 rounded-full transition-all ${
                        idx === featuredIndex ? 'bg-primary w-6' : 'bg-muted-foreground/30'
                      }`}
                      onClick={() => setFeaturedIndex(idx)}
                    />
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-full"
                  onClick={nextFeatured}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
          
          {/* Featured Carousel */}
          <div className="overflow-hidden">
            <FeaturedCreatorCard 
              creator={featuredCreators[featuredIndex]} 
              onClick={setSelectedCreator}
            />
          </div>
        </section>
      )}

      {/* Banner Ad after Featured */}
      <AisleAdPlacement type="header" accentColor="#8B5CF6" />

      {/* Trending Creators Section */}
      {trendingCreators.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-emerald-500/20">
              <TrendingUp className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Trending Now</h2>
              <p className="text-sm text-muted-foreground">Creators making waves this week</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {trendingCreators.map(creator => (
              <Card 
                key={creator.id || creator.username}
                className="p-4 text-center cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
                onClick={() => setSelectedCreator(creator)}
              >
                <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden bg-muted ring-2 ring-emerald-500/30 group-hover:ring-emerald-500 transition-all">
                  {(creator.avatar || creator.avatarUrl) ? (
                    <Image
                      src={creator.avatar || creator.avatarUrl}
                      alt={creator.name || creator.username}
                      width={64}
                      height={64}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-emerald-600/20">
                      <span className="text-xl font-bold text-emerald-600">
                        {(creator.name || creator.username || '?')[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <h4 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                  {creator.name || creator.username}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {creator.stats?.totalProducts || 0} products
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Main Content with Filters */}
      <div className="flex gap-6">
        {/* Sidebar - Desktop Only */}
        <div className="hidden lg:block w-64 flex-shrink-0 space-y-6">
          {/* Filter Card */}
          <Card className="p-4 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </h3>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
            
            {/* Art Styles */}
            <div className="mb-6">
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">Art Styles</h4>
              <div className="flex flex-wrap gap-2">
                {categories.art_styles?.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => toggleFilter(cat.slug, 'art_style')}
                    className={`
                      px-3 py-1.5 rounded-full text-xs font-medium transition-all
                      ${selectedArtStyles.includes(cat.slug)
                        ? 'text-white shadow-md'
                        : 'bg-muted hover:bg-muted/80'
                      }
                    `}
                    style={selectedArtStyles.includes(cat.slug) ? { backgroundColor: cat.color } : {}}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Mediums */}
            <div className="mb-6">
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">Mediums</h4>
              <div className="flex flex-wrap gap-2">
                {categories.mediums?.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => toggleFilter(cat.slug, 'medium')}
                    className={`
                      px-3 py-1.5 rounded-full text-xs font-medium transition-all
                      ${selectedMediums.includes(cat.slug)
                        ? 'text-white shadow-md'
                        : 'bg-muted hover:bg-muted/80'
                      }
                    `}
                    style={selectedMediums.includes(cat.slug) ? { backgroundColor: cat.color } : {}}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Commercial Services */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">Services</h4>
              <div className="flex flex-wrap gap-2">
                {categories.commercial?.map(cat => (
                  <button
                    key={cat.slug}
                    onClick={() => toggleFilter(cat.slug, 'commercial')}
                    className={`
                      px-3 py-1.5 rounded-full text-xs font-medium transition-all
                      ${selectedCommercial.includes(cat.slug)
                        ? 'text-white shadow-md'
                        : 'bg-muted hover:bg-muted/80'
                      }
                    `}
                    style={selectedCommercial.includes(cat.slug) ? { backgroundColor: cat.color } : {}}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Sidebar Ad */}
          <AisleAdPlacement type="sidebar" accentColor="#3b82f6" />
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header with Search and Sort */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/20">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">All Creators</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredCreators.length} creator{filteredCreators.length !== 1 ? 's' : ''} found
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Mobile Filter Toggle */}
              <Button 
                variant="outline" 
                className="lg:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
                {hasActiveFilters && (
                  <Badge className="ml-2" variant="secondary">
                    {selectedArtStyles.length + selectedMediums.length + selectedCommercial.length}
                  </Badge>
                )}
              </Button>
              
              {/* Sort Dropdown */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trending">
                    <span className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Trending
                    </span>
                  </SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="most-products">Most Products</SelectItem>
                  <SelectItem value="top-rated">Top Rated</SelectItem>
                  <SelectItem value="a-z">A - Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <Card className="p-4 mb-6 lg:hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Filters</h3>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear All
                  </Button>
                )}
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">Art Styles</h4>
                  <div className="flex flex-wrap gap-2">
                    {categories.art_styles?.map(cat => (
                      <button
                        key={cat.slug}
                        onClick={() => toggleFilter(cat.slug, 'art_style')}
                        className={`px-3 py-1.5 rounded-full text-xs ${
                          selectedArtStyles.includes(cat.slug)
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">Mediums</h4>
                  <div className="flex flex-wrap gap-2">
                    {categories.mediums?.map(cat => (
                      <button
                        key={cat.slug}
                        onClick={() => toggleFilter(cat.slug, 'medium')}
                        className={`px-3 py-1.5 rounded-full text-xs ${
                          selectedMediums.includes(cat.slug)
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Creator Grid */}
          {filteredCreators.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCreators.slice(0, displayCount).map((creator, index) => (
                  <div key={creator.id || creator.username || index}>
                    <CreatorCard 
                      creator={creator} 
                      onViewProfile={setSelectedCreator}
                    />
                    
                    {/* In-grid ad every 12 creators */}
                    {(index + 1) % 12 === 0 && index < displayCount - 1 && (
                      <div className="col-span-1 md:col-span-2 xl:col-span-3 my-6">
                        <AisleAdPlacement type="in-grid" accentColor="#8B5CF6" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Load More */}
              {displayCount < filteredCreators.length && (
                <div className="text-center mt-8">
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={loadMore}
                    className="px-8"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Load More Creators
                    <Badge variant="secondary" className="ml-2">
                      +{Math.min(12, filteredCreators.length - displayCount)}
                    </Badge>
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Card className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">No creators found</h3>
              <p className="text-muted-foreground mb-4">
                {hasActiveFilters 
                  ? 'Try adjusting your filters to see more creators'
                  : 'Check back later for new creators'
                }
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Creator Profile Dialog */}
      <CreatorProfileDialog 
        creator={selectedCreator}
        open={!!selectedCreator}
        onClose={() => setSelectedCreator(null)}
      />
    </div>
  );
}
