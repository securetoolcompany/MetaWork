'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  ShoppingCart, 
  Filter, 
  Palette, 
  ImageIcon, 
  Loader2, 
  Users, 
  Package, 
  Sparkles,
  ChevronRight,
  ExternalLink,
  DollarSign
} from 'lucide-react';

// Subcategory definitions for each main section
const ACCESSORIES_SUBCATEGORIES = [
  'All', 'Activewear', 'Fightwear', 'Formalwear', 'Headwear', 'Patches', 
  'Phone Cases', 'Purses & Tote Bags', 'Schoolwear', 'Streetwear', 'Swimwear'
];

const HOME_SUBCATEGORIES = [
  'All', 'Bedroom', 'Kitchen', 'Magnets & Stickers', 'Pets', 'Posters & Wall Art', 'Tech'
];

const SCHOOL_SUBCATEGORIES = [
  'All', 'Backpacks', 'School', 'Schoolwear'
];

// Category mapping for filtering
const CATEGORY_MAPPING = {
  accessories: ['apparel', 'clothing', 'accessories', 'activewear', 'fightwear', 'formalwear', 'headwear', 'patches', 'phone', 'purse', 'tote', 'bag', 'streetwear', 'swimwear', 't-shirt', 'hoodie', 'shirt'],
  home: ['home', 'office', 'bedroom', 'kitchen', 'magnet', 'sticker', 'pet', 'poster', 'wall', 'art', 'tech', 'mug', 'cup', 'pillow', 'blanket'],
  school: ['school', 'backpack', 'university', 'college', 'notebook', 'student']
};

export default function ShowroomPage() {
  const router = useRouter();
  
  // Data state
  const [products, setProducts] = useState([]);
  const [creators, setCreators] = useState([]);
  const [ipAssets, setIpAssets] = useState([]);
  const [ipCategories, setIpCategories] = useState(['All']); // Start with 'All'
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCreator, setSelectedCreator] = useState('all');
  const [viewMode, setViewMode] = useState('products');
  
  // Subcategory filters
  const [accessoriesFilter, setAccessoriesFilter] = useState('All');
  const [homeFilter, setHomeFilter] = useState('All');
  const [schoolFilter, setSchoolFilter] = useState('All');
  const [ipCategoryFilter, setIpCategoryFilter] = useState('All');
  
  // Dialog state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIP, setSelectedIP] = useState(null);
  
  // Loading state
  const [loading, setLoading] = useState(true);
  const [ipLoading, setIpLoading] = useState(false);

  // Fetch products and creators
  useEffect(() => {
    async function fetchShowroomData() {
      try {
        setLoading(true);
        const response = await fetch('/api/showroom');
        const data = await response.json();
        
        if (data.success) {
          setProducts(data.products || []);
          setCreators(data.creators || []);
        }
      } catch (error) {
        console.error('Error fetching showroom data:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchShowroomData();
  }, []);

  // Fetch IP assets when switching to IP view OR when category filter changes
  useEffect(() => {
    async function fetchIPAssets() {
      if (viewMode !== 'ip') return;
      
      try {
        setIpLoading(true);
        
        // Build query string with category filter if not 'All'
        const params = new URLSearchParams();
        if (ipCategoryFilter !== 'All') {
          params.append('category', ipCategoryFilter);
        }
        
        const response = await fetch(`/api/ip/library?${params.toString()}`);
        const data = await response.json();
        
        if (data.success) {
          setIpAssets(data.ipAssets || []);
          
          // Set categories from API filters (only on initial load when filter is 'All')
          if (ipCategoryFilter === 'All' && data.filters?.categories) {
            setIpCategories(['All', ...data.filters.categories]);
          }
        }
      } catch (error) {
        console.error('Error fetching IP assets:', error);
      } finally {
        setIpLoading(false);
      }
    }
    
    fetchIPAssets();
  }, [viewMode, ipCategoryFilter]);

  // Filter products by category and subcategory
  const filterProductsByCategory = useCallback((items, mainCategory, subcategory) => {
    const categoryKeywords = CATEGORY_MAPPING[mainCategory] || [];
    
    return items.filter(product => {
      // Check if product matches main category
      const productCategories = (product.categories || []).map(c => c.toLowerCase());
      const productName = (product.name || product.title || '').toLowerCase();
      const baseProduct = (product.baseProduct || product.catalogProductName || '').toLowerCase();
      
      const matchesMainCategory = categoryKeywords.some(keyword => 
        productCategories.some(cat => cat.includes(keyword)) ||
        productName.includes(keyword) ||
        baseProduct.includes(keyword)
      );
      
      if (!matchesMainCategory) return false;
      
      // Apply subcategory filter if not "All"
      if (subcategory && subcategory !== 'All') {
        const subLower = subcategory.toLowerCase();
        return productCategories.some(cat => cat.includes(subLower)) ||
               productName.includes(subLower) ||
               baseProduct.includes(subLower);
      }
      
      return true;
    });
  }, []);

  // Apply search and creator filters
  const applyFilters = useCallback((items, isIP = false) => {
    let filtered = [...items];
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => {
        const name = (item.name || item.title || '').toLowerCase();
        const description = (item.description || '').toLowerCase();
        const categories = (item.categories || item.tags || []).join(' ').toLowerCase();
        return name.includes(query) || description.includes(query) || categories.includes(query);
      });
    }
    
    // Creator filter
    if (selectedCreator !== 'all') {
      filtered = filtered.filter(item => {
        if (isIP) {
          return item.ownerId === selectedCreator || item.userId === selectedCreator;
        }
        return item.userId === selectedCreator;
      });
    }
    
    return filtered;
  }, [searchQuery, selectedCreator]);

  // Filtered products for each section
  const accessoriesProducts = useMemo(() => {
    const categoryFiltered = filterProductsByCategory(products, 'accessories', accessoriesFilter);
    return applyFilters(categoryFiltered);
  }, [products, accessoriesFilter, filterProductsByCategory, applyFilters]);

  const homeProducts = useMemo(() => {
    const categoryFiltered = filterProductsByCategory(products, 'home', homeFilter);
    return applyFilters(categoryFiltered);
  }, [products, homeFilter, filterProductsByCategory, applyFilters]);

  const schoolProducts = useMemo(() => {
    const categoryFiltered = filterProductsByCategory(products, 'school', schoolFilter);
    return applyFilters(categoryFiltered);
  }, [products, schoolFilter, filterProductsByCategory, applyFilters]);

  // Filtered IP assets (search + creator only, category is handled by API)
  const filteredIPAssets = useMemo(() => {
    return applyFilters(ipAssets, true);
  }, [ipAssets, applyFilters]);

  // Stats
  const stats = useMemo(() => ({
    creators: creators.length,
    products: products.length,
    ipAssets: ipAssets.length
  }), [creators.length, products.length, ipAssets.length]);

  // Handle IP selection for design
  const handleDesignWithIP = (ip) => {
    sessionStorage.setItem('selectedIP', JSON.stringify(ip));
    router.push('/product/creator');
  };

  // Product Card Component
  const ProductCard = ({ product }) => {
    const [imgError, setImgError] = useState(false);
    const imageUrl = product.imageUrl;
    const productName = product.name || product.title || 'Untitled Product';
    const category = product.categories?.[0] || product.baseProduct || 'Product';
    
    return (
      <Card 
        className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] bg-card"
        onClick={() => setSelectedProduct(product)}
      >
        <div className="relative aspect-square overflow-hidden bg-muted">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={productName}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgError(true)}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
              <Package className="w-12 h-12 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">No Image</span>
            </div>
          )}
          {category && (
            <Badge className="absolute top-2 left-2 bg-background/90 text-foreground text-xs">
              {category}
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {productName}
          </h3>
          {product.price && (
            <p className="text-lg font-bold text-primary">${Number(product.price).toFixed(2)}</p>
          )}
          <Button variant="outline" size="sm" className="w-full mt-3 gap-2">
            View Details
            <ChevronRight className="w-4 h-4" />
          </Button>
        </CardContent>
      </Card>
    );
  };

  // IP Asset Card Component
  const IPAssetCard = ({ ip }) => {
    const [imgError, setImgError] = useState(false);
    const imageUrl = ip.imageUrl || ip.thumbnailUrl;
    const displayCategory = ip.systemCategory || ip.category;
    
    return (
      <Card 
        className="group overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] bg-card"
        onClick={() => setSelectedIP(ip)}
      >
        <div className="relative aspect-square overflow-hidden bg-muted">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={ip.name || 'IP Asset'}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgError(true)}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-500/10 to-blue-500/10">
              <ImageIcon className="w-12 h-12 text-muted-foreground mb-2" />
              <span className="text-xs text-muted-foreground">IP Asset</span>
            </div>
          )}
          {displayCategory && (
            <Badge className="absolute top-2 left-2 bg-purple-500/90 text-white text-xs">
              {displayCategory}
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-1 mb-1 group-hover:text-primary transition-colors">
            {ip.name || 'Untitled IP'}
          </h3>
          <p className="text-sm text-muted-foreground mb-2">
            by {ip.ownerName || ip.ownerUsername || 'Unknown'}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-green-500">
              <DollarSign className="w-4 h-4" />
              <span className="font-semibold">{Number(ip.licensingFee || 0).toFixed(2)}</span>
              <span className="text-xs text-muted-foreground">/ use</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Section Header Component
  const SectionHeader = ({ title, description, count }) => (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Badge variant="secondary">{count} items</Badge>
      </div>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );

  // Subcategory Tabs Component
  const SubcategoryTabs = ({ categories, value, onChange }) => (
    <div className="flex flex-wrap gap-2 mb-6">
      {categories.map((cat) => (
        <Button
          key={cat}
          variant={value === cat ? 'default' : 'outline'}
          size="sm"
          onClick={() => onChange(cat)}
          className="text-sm"
        >
          {cat}
        </Button>
      ))}
    </div>
  );

  // Ad Space Component
  const AdSpace = ({ title, description, gradient }) => (
    <div className={`rounded-xl p-8 my-12 ${gradient}`}>
      <div className="max-w-2xl mx-auto text-center text-white">
        <h3 className="text-2xl font-bold mb-2">{title}</h3>
        <p className="text-white/80 mb-4">{description}</p>
        <Button variant="secondary" className="gap-2">
          Learn More
          <ExternalLink className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  // Product Detail Dialog
  const ProductDetailDialog = () => (
    <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{selectedProduct?.name || selectedProduct?.title || 'Product Details'}</DialogTitle>
          <DialogDescription>
            {selectedProduct?.baseProduct || selectedProduct?.catalogProductName || 'Product'}
          </DialogDescription>
        </DialogHeader>
        
        {selectedProduct && (
          <div className="space-y-6">
            {/* Product Images */}
            <div className="grid grid-cols-2 gap-4">
              {selectedProduct.imageUrl && (
                <div className="relative aspect-square rounded-lg overflow-hidden bg-muted col-span-2">
                  <Image
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name || 'Product'}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              {selectedProduct.images?.slice(1, 5).map((img, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                  <Image
                    src={img}
                    alt={`${selectedProduct.name} ${i + 2}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ))}
            </div>
            
            {/* Product Info */}
            <div className="space-y-4">
              {selectedProduct.description && (
                <div>
                  <h4 className="font-semibold mb-2">Description</h4>
                  <p className="text-muted-foreground">{selectedProduct.description}</p>
                </div>
              )}
              
              {selectedProduct.categories?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Categories</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.categories.map((cat, i) => (
                      <Badge key={i} variant="secondary">{cat}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  {selectedProduct.price && (
                    <p className="text-2xl font-bold text-primary">
                      ${Number(selectedProduct.price).toFixed(2)}
                    </p>
                  )}
                </div>
                <Button className="gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );

  // IP Detail Dialog
  const IPDetailDialog = () => (
    <Dialog open={!!selectedIP} onOpenChange={() => setSelectedIP(null)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{selectedIP?.name || 'IP Asset Details'}</DialogTitle>
          <DialogDescription>
            Licensed intellectual property
          </DialogDescription>
        </DialogHeader>
        
        {selectedIP && (
          <div className="space-y-6">
            {/* IP Image */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
              {selectedIP.imageUrl || selectedIP.thumbnailUrl ? (
                <Image
                  src={selectedIP.imageUrl || selectedIP.thumbnailUrl}
                  alt={selectedIP.name || 'IP Asset'}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
            </div>
            
            {/* IP Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Creator</p>
                  <p className="font-semibold">{selectedIP.ownerName || selectedIP.ownerUsername || 'Unknown'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Licensing Fee</p>
                  <p className="text-xl font-bold text-green-500">
                    ${Number(selectedIP.licensingFee || 0).toFixed(2)}
                  </p>
                </div>
              </div>
              
              {(selectedIP.systemCategory || selectedIP.category) && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Category</p>
                  <Badge variant="secondary">{selectedIP.systemCategory || selectedIP.category}</Badge>
                </div>
              )}
              
              {selectedIP.description && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{selectedIP.description}</p>
                </div>
              )}
              
              {(selectedIP.userTags?.length > 0 || selectedIP.tags?.length > 0) && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {(selectedIP.userTags || selectedIP.tags || []).map((tag, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="pt-4 border-t">
                <Button 
                  className="w-full gap-2" 
                  onClick={() => handleDesignWithIP(selectedIP)}
                >
                  <Palette className="w-4 h-4" />
                  Design with this IP
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-lg text-muted-foreground">Loading showroom...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-purple-600/20 border-b">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Creator Showroom
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover unique products from talented creators worldwide
            </p>
          </div>

          {/* Search and Filter Row */}
          <div className="flex flex-col md:flex-row gap-4 max-w-3xl mx-auto mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search products, IP assets, or creators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
            <Select value={selectedCreator} onValueChange={setSelectedCreator}>
              <SelectTrigger className="w-full md:w-[200px] h-12">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by Creator" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Creators</SelectItem>
                {creators.map((creator) => (
                  <SelectItem key={creator.id} value={creator.id}>
                    {creator.name || creator.username || 'Unknown'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            <Card className="p-4 text-center bg-background/60 backdrop-blur">
              <Users className="w-6 h-6 mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold">{stats.creators}</p>
              <p className="text-sm text-muted-foreground">Creators</p>
            </Card>
            <Card className="p-4 text-center bg-background/60 backdrop-blur">
              <Package className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{stats.products}</p>
              <p className="text-sm text-muted-foreground">Products</p>
            </Card>
            <Card className="p-4 text-center bg-background/60 backdrop-blur">
              <Sparkles className="w-6 h-6 mx-auto mb-2 text-amber-500" />
              <p className="text-2xl font-bold">{stats.ipAssets}</p>
              <p className="text-sm text-muted-foreground">IP Assets</p>
            </Card>
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <Tabs value={viewMode} onValueChange={setViewMode} className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 h-14">
              <TabsTrigger value="products" className="text-sm gap-2">
                <Package className="w-4 h-4" />
                Shop by Product
              </TabsTrigger>
              <TabsTrigger value="aisles" className="text-sm gap-2">
                <Users className="w-4 h-4" />
                Shop by Aisle
              </TabsTrigger>
              <TabsTrigger value="ip" className="text-sm gap-2">
                <ImageIcon className="w-4 h-4" />
                Browse IP Assets
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Products View */}
        {viewMode === 'products' && (
          <div className="space-y-12">
            {/* Accessories & Apparel Section */}
            <section>
              <SectionHeader 
                title="Accessories & Apparel"
                description="Explore custom clothing, accessories, and wearable designs from our creators"
                count={accessoriesProducts.length}
              />
              <SubcategoryTabs 
                categories={ACCESSORIES_SUBCATEGORIES}
                value={accessoriesFilter}
                onChange={setAccessoriesFilter}
              />
              {accessoriesProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {accessoriesProducts.slice(0, 10).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No products found in this category</p>
                </Card>
              )}
            </section>

            {/* Ad Space 1 */}
            <AdSpace 
              title="Premium Design Tools for Creators"
              description="Unlock advanced features and grow your creative business with our Pro plan"
              gradient="bg-gradient-to-r from-purple-600 to-blue-600"
            />

            {/* Home & Office Section */}
            <section>
              <SectionHeader 
                title="Home & Office"
                description="Transform your space with unique home decor and office accessories"
                count={homeProducts.length}
              />
              <SubcategoryTabs 
                categories={HOME_SUBCATEGORIES}
                value={homeFilter}
                onChange={setHomeFilter}
              />
              {homeProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {homeProducts.slice(0, 10).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No products found in this category</p>
                </Card>
              )}
            </section>

            {/* Ad Space 2 */}
            <AdSpace 
              title="Become a Creator"
              description="Start selling your designs today and earn revenue from every sale"
              gradient="bg-gradient-to-r from-amber-500 to-orange-600"
            />

            {/* School & University Section */}
            <section>
              <SectionHeader 
                title="School & University"
                description="Show your school spirit with custom educational merchandise"
                count={schoolProducts.length}
              />
              <SubcategoryTabs 
                categories={SCHOOL_SUBCATEGORIES}
                value={schoolFilter}
                onChange={setSchoolFilter}
              />
              {schoolProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {schoolProducts.slice(0, 10).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No products found in this category</p>
                </Card>
              )}
            </section>
          </div>
        )}

        {/* Aisles View (Placeholder) */}
        {viewMode === 'aisles' && (
          <div className="text-center py-20">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Shop by Aisle</h2>
            <p className="text-muted-foreground mb-6">
              Browse creator storefronts and discover their collections
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {creators.slice(0, 8).map((creator) => (
                <Card 
                  key={creator.id}
                  className="p-6 text-center cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => router.push(`/aisle/${creator.username || creator.id}`)}
                >
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {(creator.name || creator.username || '?')[0].toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-semibold line-clamp-1">
                    {creator.name || creator.username || 'Creator'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {creator.membershipTier || 'Creator'}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* IP Assets View */}
        {viewMode === 'ip' && (
          <div>
            <SectionHeader 
              title="Browse IP Assets"
              description="License intellectual property from creators for your products"
              count={filteredIPAssets.length}
            />
            
            {/* IP Category Tabs - Now using real categories from API */}
            {ipCategories.length > 1 && (
              <SubcategoryTabs 
                categories={ipCategories}
                value={ipCategoryFilter}
                onChange={setIpCategoryFilter}
              />
            )}
            
            {ipLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading IP assets...</span>
              </div>
            ) : filteredIPAssets.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredIPAssets.map((ip) => (
                  <IPAssetCard key={ip.id} ip={ip} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No IP assets found</p>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <ProductDetailDialog />
      <IPDetailDialog />
    </div>
  );
}
