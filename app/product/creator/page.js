'use client';
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Loader2, Search, Filter, X, Palette, Save, ArrowLeft, 
  Wallet, CheckCircle, AlertCircle, Tag, Layers, DollarSign,
  Grid3x3, Info
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

const MAX_CATEGORIES = 3;

// Predefined categories for selection
const AVAILABLE_CATEGORIES = [
  'Apparel', 'T-Shirts', 'Hoodies', 'Hats', 'Accessories',
  'Home & Living', 'Drinkware', 'Wall Art', 'Stickers', 'Phone Cases',
  'Bags', 'Posters', 'Art Prints', 'Limited Edition'
];

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={null}>
      <ProductCreatorInner />
    </Suspense>
  );
}

function ProductCreatorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editProductId = searchParams.get('productId');
  
  const { accountAddress, isConnected, connect } = useWallet();
  const edmContainerRef = useRef(null);
  const pfDesignMakerRef = useRef(null);

  // Step state: 'catalog' | 'design' | 'metadata'
  const [step, setStep] = useState('catalog');
  
  // Catalog state
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Selected blank product
  const [selectedBlank, setSelectedBlank] = useState(null);
  
  // EDM state
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmNonce, setEdmNonce] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  
  // Design saved from EDM
  const [savedDesign, setSavedDesign] = useState(null);
  
  // Product metadata form
  const [productForm, setProductForm] = useState({
    title: '',
    description: '',
    price: '',
    categories: [],
    tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  
  // Auth prompt dialog
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  
  // Edit mode: load existing product
  const [editProduct, setEditProduct] = useState(null);
  const [loadingEditProduct, setLoadingEditProduct] = useState(false);

  // Load catalog on mount
  useEffect(() => {
    fetchCatalog();
  }, []);

  // Load product if editing
  useEffect(() => {
    if (editProductId) {
      loadProductForEdit(editProductId);
    }
  }, [editProductId]);

  // Load Printful EDM script
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      script.onload = () => {
        console.log('Printful EDM script loaded successfully');
      };
      script.onerror = (e) => {
        console.error('Failed to load Printful EDM script:', e);
      };
      document.head.appendChild(script);
      
      return () => {
        // Cleanup on unmount
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      };
    }
  }, []);

  const fetchCatalog = async () => {
    try {
      setLoadingCatalog(true);
      setCatalogError(null);
      
      const params = new URLSearchParams();
      params.set('all', 'true'); // Fetch all products for filtering
      
      const response = await fetch(`/api/printful/catalog?${params.toString()}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load catalog');
      }
      
      setCatalogProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Catalog fetch error:', error);
      setCatalogError(error.message);
      toast.error('Failed to load product catalog');
    } finally {
      setLoadingCatalog(false);
    }
  };

  const loadProductForEdit = async (productId) => {
    try {
      setLoadingEditProduct(true);
      
      const response = await fetch(`/api/metawork/products/create-from-edm?productId=${productId}`, {
        headers: {
          'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to load product');
      }
      
      const product = data.product;
      setEditProduct(product);
      
      // Pre-fill the form
      setProductForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        categories: product.categories || [],
        tags: product.tags || []
      });
      
      // Set the external product ID for EDM
      setExternalProductId(product.externalProductId);
      
      // If we have catalog product info, select it
      if (product.catalogProductId) {
        const blank = catalogProducts.find(p => p.catalogProductId === product.catalogProductId);
        if (blank) {
          setSelectedBlank(blank);
        }
      }
      
      // Go directly to design step for edit mode
      if (product.externalProductId) {
        setStep('design');
        initializeEDM(product.externalProductId, product.catalogProductId);
      }
      
    } catch (error) {
      console.error('Load product error:', error);
      toast.error('Failed to load product for editing');
    } finally {
      setLoadingEditProduct(false);
    }
  };

  const handleSelectBlank = (product) => {
    setSelectedBlank(product);
    // Generate external product ID
    const extId = uuidv4();
    setExternalProductId(extId);
    setStep('design');
    initializeEDM(extId, product.catalogProductId);
  };

  const initializeEDM = async (extProductId, catalogProductId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      setEdmReady(false);
      
      // Request nonce from our API
      const response = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalProductId: extProductId,
          externalCustomerId: accountAddress || null
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get EDM nonce');
      }
      
      // Extract the actual nonce string from the nested response
      const nonceString = typeof data.nonce === 'object' ? data.nonce.nonce : data.nonce;
      setEdmNonce(nonceString);
      
      console.log('Got EDM nonce:', nonceString);
      
      // Wait for the script to be ready
      const waitForScript = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
          const maxAttempts = 50; // 5 seconds max
          
          const checkScript = () => {
            attempts++;
            if (window.PFDesignMaker) {
              resolve(true);
            } else if (attempts >= maxAttempts) {
              reject(new Error('Printful script did not load'));
            } else {
              setTimeout(checkScript, 100);
            }
          };
          checkScript();
        });
      };
      
      try {
        await waitForScript();
        
        if (edmContainerRef.current) {
          console.log('Initializing PFDesignMaker with:', {
            elemId: 'edm-container',
            nonce: nonceString,
            externalProductId: extProductId,
            productId: catalogProductId
          });
          
          pfDesignMakerRef.current = new window.PFDesignMaker({
            elemId: 'edm-container',
            nonce: nonceString,
            externalProductId: extProductId,
            initProduct: {
              productId: catalogProductId
            },
            onTemplateSaved: handleEdmSave,
            onError: handleEdmError,
            onIframeLoaded: () => {
              console.log('EDM iframe loaded');
              setEdmReady(true);
              setEdmLoading(false);
            }
          });
          
          console.log('EDM initialized successfully');
        } else {
          throw new Error('Container element not found');
        }
      } catch (scriptError) {
        console.error('Script loading error:', scriptError);
        setEdmError('Design maker script failed to load. Please refresh the page.');
        setEdmLoading(false);
      }
      
    } catch (error) {
      console.error('EDM initialization error:', error);
      setEdmError(error.message);
      setEdmLoading(false);
      toast.error('Failed to initialize design maker');
    }
  };

  const handleEdmSave = useCallback((templateId) => {
    console.log('EDM template saved, templateId:', templateId);
    setSavedDesign({ template_id: templateId });
    setStep('metadata');
    toast.success('Design saved! Now add product details.');
  }, []);

  const handleEdmError = useCallback((error) => {
    console.error('EDM error:', error);
    
    // Check for specific error types
    const errorMessage = typeof error === 'object' 
      ? (error.message || error.data || JSON.stringify(error))
      : error;
    
    if (errorMessage?.includes('not whitelisted') || errorMessage?.includes('invalidOrigin')) {
      setEdmError('Domain not whitelisted. Please add this domain to your Printful Developer Portal settings.');
      toast.error('Domain not authorized for Printful EDM. Contact your administrator.');
    } else {
      toast.error('Design maker error: ' + (errorMessage || 'Unknown error'));
    }
  }, []);

  const handleCategoryToggle = (category) => {
    setProductForm(prev => {
      const current = prev.categories;
      if (current.includes(category)) {
        return { ...prev, categories: current.filter(c => c !== category) };
      }
      if (current.length >= MAX_CATEGORIES) {
        toast.error(`Maximum ${MAX_CATEGORIES} categories allowed`);
        return prev;
      }
      return { ...prev, categories: [...current, category] };
    });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag) return;
    if (productForm.tags.includes(tag)) {
      toast.error('Tag already added');
      return;
    }
    setProductForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setProductForm(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSaveProduct = async () => {
    // Check authentication
    if (!isConnected) {
      setShowAuthPrompt(true);
      return;
    }

    // Validate form
    if (!productForm.title.trim()) {
      toast.error('Product title is required');
      return;
    }
    
    if (!productForm.price || parseFloat(productForm.price) <= 0) {
      toast.error('Valid price is required');
      return;
    }

    try {
      setSaving(true);
      
      const payload = {
        productId: editProduct?.id || undefined,
        externalProductId,
        printfulTemplateId: savedDesign?.template_id || null,
        catalogProductId: selectedBlank?.catalogProductId || editProduct?.catalogProductId,
        catalogVariantIds: savedDesign?.variant_ids || [],
        placements: savedDesign?.placements || [],
        title: productForm.title.trim(),
        description: productForm.description.trim(),
        price: parseFloat(productForm.price),
        categories: productForm.categories,
        tags: productForm.tags
      };

      const response = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save product');
      }

      toast.success(data.updated ? 'Product updated!' : 'Product created!');
      
      // Navigate to my products page
      router.push('/my-products');
      
    } catch (error) {
      console.error('Save product error:', error);
      toast.error(error.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleConnectWallet = async () => {
    setShowAuthPrompt(false);
    try {
      await connect();
      // After connecting, try to save again
      if (isConnected) {
        handleSaveProduct();
      }
    } catch (error) {
      toast.error('Failed to connect wallet');
    }
  };

  // Filter catalog products
  const filteredProducts = catalogProducts.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.type?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || 
      product.mainCategory === selectedCategory ||
      product.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Render catalog picker
  const renderCatalogPicker = () => (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Choose Your Product</h1>
          <p className="text-muted-foreground mt-1">Select a blank product to start designing</p>
        </div>
        {!isConnected && (
          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
            <Info className="w-3 h-3 mr-1" />
            Connect wallet to save designs
          </Badge>
        )}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={selectedCategory ? 'outline' : 'default'}
            size="sm"
            onClick={() => setSelectedCategory('')}
          >
            All
          </Button>
          {categories.slice(0, 6).map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loadingCatalog && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading catalog...</span>
        </div>
      )}

      {/* Error state */}
      {catalogError && (
        <Card className="bg-destructive/10 border-destructive">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive mb-2" />
            <p className="text-destructive">{catalogError}</p>
            <Button variant="outline" className="mt-4" onClick={fetchCatalog}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Product grid */}
      {!loadingCatalog && !catalogError && (
        <div className="grid gap-4 md:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredProducts.map((product) => (
            <Card
              key={product.catalogProductId}
              className="group cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden"
              onClick={() => handleSelectBlank(product)}
            >
              <div className="aspect-square relative bg-muted">
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="object-contain w-full h-full p-4 group-hover:scale-105 transition-transform"
                />
                <Badge className="absolute top-2 left-2 text-xs">
                  {product.mainCategory}
                </Badge>
              </div>
              <CardContent className="p-3">
                <h3 className="font-medium text-sm line-clamp-2">{product.name}</h3>
                {product.variantCount > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {product.variantCount} variants
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loadingCatalog && !catalogError && filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Palette className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No products found matching your search</p>
        </div>
      )}
    </div>
  );

  // Render EDM design step
  const renderDesignStep = () => (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="border-b bg-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => {
            if (pfDesignMakerRef.current) {
              pfDesignMakerRef.current = null;
            }
            setStep('catalog');
            setSelectedBlank(null);
            setEdmNonce(null);
            setEdmReady(false);
          }}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Catalog
          </Button>
          {selectedBlank && (
            <div className="hidden sm:block">
              <span className="text-muted-foreground">Designing: </span>
              <span className="font-medium">{selectedBlank.name}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {!isConnected && (
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
              <Wallet className="w-3 h-3 mr-1" />
              Design mode (connect to save)
            </Badge>
          )}
          {edmReady && (
            <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
              <CheckCircle className="w-3 h-3 mr-1" />
              Designer Ready
            </Badge>
          )}
        </div>
      </div>

      {/* EDM Container */}
      <div className="flex-1 relative">
        {edmLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading Design Maker...</p>
            </div>
          </div>
        )}
        
        {edmError && (
          <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
            <Card className="max-w-md bg-destructive/10 border-destructive">
              <CardContent className="p-6 text-center">
                <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
                <p className="text-destructive mb-4">{edmError}</p>
                <Button onClick={() => initializeEDM(externalProductId, selectedBlank?.catalogProductId)}>
                  Retry
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
        
        <div 
          id="edm-container" 
          ref={edmContainerRef}
          className="w-full h-full min-h-[600px]"
        />
      </div>

      {/* Help text */}
      <div className="border-t bg-card p-3 text-center text-sm text-muted-foreground">
        <p>Use the design tools above to create your product. Click "Save" in the designer when done.</p>
      </div>
    </div>
  );

  // Render metadata form
  const renderMetadataForm = () => (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => setStep('design')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Designer
        </Button>
      </div>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Product Details</h1>
        <p className="text-muted-foreground mt-1">Add information about your product</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-2">
              Product Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Abstract Art Premium Tee"
              value={productForm.title}
              onChange={(e) => setProductForm(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your product..."
              rows={3}
              value={productForm.description}
              onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Selling Price <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="29.99"
                className="pl-8"
                value={productForm.price}
                onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
              />
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Categories <span className="text-xs text-muted-foreground">(max {MAX_CATEGORIES})</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_CATEGORIES.map(cat => (
                <Badge
                  key={cat}
                  variant={productForm.categories.includes(cat) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/80"
                  onClick={() => handleCategoryToggle(cat)}
                >
                  {cat}
                  {productForm.categories.includes(cat) && (
                    <X className="h-3 w-3 ml-1" />
                  )}
                </Badge>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Tags <span className="text-xs text-muted-foreground">(unlimited)</span>
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              />
              <Button type="button" variant="outline" onClick={handleAddTag}>
                Add
              </Button>
            </div>
            {productForm.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {productForm.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    #{tag}
                    <X 
                      className="h-3 w-3 cursor-pointer hover:text-destructive" 
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Save button */}
      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => setStep('design')}>
          Back to Designer
        </Button>
        <Button 
          onClick={handleSaveProduct} 
          disabled={saving || !productForm.title || !productForm.price}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              {editProduct ? 'Update Product' : 'Create Product'}
            </>
          )}
        </Button>
      </div>

      {/* Auth requirement notice */}
      {!isConnected && (
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-600">Wallet Connection Required</p>
                <p className="text-sm text-muted-foreground">Connect your wallet to save products and mint IP</p>
              </div>
            </div>
            <Button onClick={() => connect()}>
              Connect Wallet
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // Auth prompt dialog
  const renderAuthPrompt = () => (
    <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
          <DialogDescription>
            You need to connect your wallet to save products and publish to your Aisle or the MetaWork Showroom.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <p className="text-sm text-muted-foreground">
            Your design has been saved locally. Connect your wallet to:
          </p>
          <ul className="text-sm space-y-2">
            <li className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Save products to your account
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Mint IP assets on Algorand
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Publish to your Aisle storefront
            </li>
          </ul>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setShowAuthPrompt(false)}>
            Continue Designing
          </Button>
          <Button className="flex-1" onClick={handleConnectWallet}>
            <Wallet className="h-4 w-4 mr-2" />
            Connect Wallet
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="flex flex-col h-full">
      <Header title="Product Creator" />
      
      <div className="flex-1 overflow-auto">
        {loadingEditProduct && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading product...</span>
          </div>
        )}
        
        {!loadingEditProduct && step === 'catalog' && renderCatalogPicker()}
        {!loadingEditProduct && step === 'design' && renderDesignStep()}
        {!loadingEditProduct && step === 'metadata' && renderMetadataForm()}
      </div>

      {renderAuthPrompt()}
    </div>
  );
}
