'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';
import BlankProductDetailsDialog from '@/components/product-creator/BlankProductDetailsDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Loader2,
  Search,
  X,
  Palette,
  Save,
  ArrowLeft,
  Wallet,
  CheckCircle,
  AlertCircle,
  Tag,
  Layers,
  DollarSign,
  Info,
  Image as ImageIcon,
  FileDown,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

const MAX_CATEGORIES = 3;

const AVAILABLE_CATEGORIES = [
  'Apparel',
  'T-Shirts',
  'Hoodies',
  'Hats',
  'Accessories',
  'Home & Living',
  'Drinkware',
  'Wall Art',
  'Stickers',
  'Phone Cases',
  'Bags',
  'Posters',
  'Art Prints',
  'Limited Edition',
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

  // Selected blank product & details view
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [viewingBlank, setViewingBlank] = useState(null);

  // EDM state
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmNonce, setEdmNonce] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);

  // Design saved from EDM
  const [savedDesign, setSavedDesign] = useState(null);

  // IP usage state
  const [selectedIPs, setSelectedIPs] = useState([]);

  // Product metadata form
  const [productForm, setProductForm] = useState({
    title: '',
    description: '',
    price: '',
    categories: [],
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Auth prompt dialog
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  // Save Design as IP dialog
  const [showSaveAsIPDialog, setShowSaveAsIPDialog] = useState(false);
  const [saveAsIPForm, setSaveAsIPForm] = useState({
    name: '',
    description: '',
    category: 'artwork',
    licensingFee: '2.50',
    tags: [],
  });
  const [savingAsIP, setSavingAsIP] = useState(false);

  // Edit mode: load existing product
  const [editProduct, setEditProduct] = useState(null);
  const [loadingEditProduct, setLoadingEditProduct] = useState(false);

  // Pricing info
  const [baseProductPrice, setBaseProductPrice] = useState(0);
  const [adminMarkup, setAdminMarkup] = useState(0);

  // --- HELPER: Get Price from Product Object ---
  const getProductPrice = (product) => {
    if (!product) return 0;
    // 1. Check direct properties
    if (product.effectivePrice) return parseFloat(product.effectivePrice);
    if (product.basePrice) return parseFloat(product.basePrice);
    
    // 2. Check nested variants (Printful usually puts it here)
    if (product.variants && product.variants.length > 0) {
      // Find the cheapest variant to show "Starting at" price
      const prices = product.variants
        .map(v => parseFloat(v.price || v.retail_price || 0))
        .filter(p => p > 0);
      
      if (prices.length > 0) return Math.min(...prices);
    }
    
    return 0; // Fallback
  };
  // ---------------------------------------------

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
      script.onload = () => console.log('Printful EDM script loaded');
      script.onerror = (e) =>
        console.error('Failed to load Printful EDM script:', e);
      document.head.appendChild(script);
      return () => {
        if (script.parentNode) script.parentNode.removeChild(script);
      };
    }
  }, []);

  // --- Initialize EDM via Effect with Hardening ---
  useEffect(() => {
    // Only initialize if we are on the design step, have IDs, and the container ref is present
    if (step === 'design' && externalProductId && selectedBlank) {
      // Small timeout to allow the new layout (calc height) to paint
      const timer = setTimeout(() => {
        // Guard: Prevent double initialization
        if (!pfDesignMakerRef.current) {
          initializeEDM(externalProductId, selectedBlank.catalogProductId);
        }
      }, 100);
      return () => clearTimeout(timer);
    }

    // Cleanup when leaving design step
    return () => {
      if (step !== 'design' && pfDesignMakerRef.current) {
         pfDesignMakerRef.current = null;
         setEdmReady(false);
      }
    };
  }, [step, externalProductId, selectedBlank]); 

  const fetchCatalog = async () => {
    try {
      setLoadingCatalog(true);
      setCatalogError(null);

      const response = await fetch('/api/printful/products-with-pricing');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load catalog');

      setCatalogProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (error) {
      setCatalogError(error.message);
      toast.error('Failed to load product catalog');
    } finally {
      setLoadingCatalog(false);
    }
  };

  const loadProductForEdit = async (productId) => {
    try {
      setLoadingEditProduct(true);
      
      // Use credentials: include to handle auth cookie automatically
      const response = await fetch(
        `/api/metawork/products/create-from-edm?productId=${productId}`,
        {
           headers: { 'Content-Type': 'application/json' },
           credentials: 'include'
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load product');

      const product = data.product;
      setEditProduct(product);

      setProductForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        categories: product.categories || [],
        tags: product.tags || [],
      });

      setExternalProductId(product.externalProductId);

      if (product.catalogProductId) {
        // We need to fetch catalog to get the full blank object if not already loaded
        // For now, assume catalog is loaded or loading. 
        // Ideally, we'd wait for catalog, but for edit mode let's just use what data we have.
        // If catalogProducts is empty, we might miss the base price temporarily.
        const blank = catalogProducts.find(
          (p) => p.catalogProductId === product.catalogProductId
        );
        if (blank) {
          setSelectedBlank(blank);
          setBaseProductPrice(getProductPrice(blank));
        } else {
            // Fallback if catalog not loaded yet - trust the product's stored cost
            setBaseProductPrice(product.baseProductCost || 0);
        }
      }

      if (product.externalProductId) {
        setStep('design');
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
    
    // Use the helper to get the price
    const price = getProductPrice(product);
    setBaseProductPrice(price);
    
    setAdminMarkup(product.flatMarkup || 0);

    const extId = uuidv4();
    setExternalProductId(extId);
    setStep('design');
  };

  const initializeEDM = async (extProductId, catalogProductId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      setEdmReady(false);

      const response = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalProductId: extProductId,
          externalCustomerId: accountAddress || null,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || 'Failed to get EDM nonce');

      const nonceString =
        typeof data.nonce === 'object' ? data.nonce.nonce : data.nonce;
      setEdmNonce(nonceString);

      const waitForScript = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
          const maxAttempts = 50;
          const checkScript = () => {
            attempts++;
            if (window.PFDesignMaker) resolve();
            else if (attempts >= maxAttempts)
              reject(new Error('Printful script did not load'));
            else setTimeout(checkScript, 100);
          };
          checkScript();
        });
      };

      await waitForScript();

      if (edmContainerRef.current) {
        if (!pfDesignMakerRef.current) {
            pfDesignMakerRef.current = new window.PFDesignMaker({
              elemId: 'edm-container',
              nonce: nonceString,
              externalProductId: extProductId,
              initProduct: { productId: catalogProductId },
              onTemplateSaved: handleEdmSave,
              onError: handleEdmError,
              onIframeLoaded: () => {
                console.log('EDM iframe loaded');
                setEdmReady(true);
                setEdmLoading(false);
                if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('resize'));
                }
              },
            });
        }
      } else {
        throw new Error('Container element not found');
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
    // Intercept Save: Warn user about billing
    toast.success('Design saved!', {
        description: 'Review the "Design Properties" panel to remove any unused IPs so you aren\'t charged for them.',
        duration: 6000
    });
    setStep('metadata');
  }, []);

  const handleEdmError = useCallback((error) => {
    console.error('EDM error:', error);
    const errorMessage =
      typeof error === 'object'
        ? error.message || error.data || JSON.stringify(error)
        : error;

    if (
      errorMessage?.includes('not whitelisted') ||
      errorMessage?.includes('invalidOrigin')
    ) {
      setEdmError('Domain not whitelisted. Please update Printful settings.');
      toast.error(
        'Domain not authorized for Printful EDM. Contact your administrator.'
      );
    } else {
      toast.error(
        'Design maker error: ' + (errorMessage || 'Unknown error')
      );
    }
  }, []);

  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current) {
        toast.warning('Designer not ready', {
            description: 'Please wait for the editor to load.'
        });
        return;
    }
    
    // 1. Try to add layer
    try {
        pfDesignMakerRef.current.sendMessage('add-layer', { 
            url: ip.imageUrl,
            name: ip.name 
        });
        
        // 2. Only add to bill if successful
        setSelectedIPs((prev) => [...prev, ip]);
        toast.success(`Added "${ip.name}"`, {
            description: `Licensing fee: $${(ip.licensingFee || 0).toFixed(2)}`
        });
    } catch (e) {
        console.error("Failed to add layer:", e);
        toast.error("Failed to add image to editor");
    }
  };

  const handleRemoveIP = (ipId) => {
    setSelectedIPs((prev) => {
      const index = prev.findIndex((ip) => ip.id === ipId);
      if (index > -1) {
        const newList = [...prev];
        newList.splice(index, 1);
        return newList;
      }
      return prev;
    });
  };

  const handleUpdateIPQuantity = (ipId, delta) => {
    if (delta > 0) {
      const ip = selectedIPs.find((ip) => ip.id === ipId);
      if (ip) setSelectedIPs((prev) => [...prev, ip]);
    } else {
      handleRemoveIP(ipId);
    }
  };

  const handleCategoryToggle = (category) => {
    setProductForm((prev) => {
      const current = prev.categories;
      if (current.includes(category)) {
        return {
          ...prev,
          categories: current.filter((c) => c !== category),
        };
      }
      if (current.length >= MAX_CATEGORIES) return prev;
      return { ...prev, categories: [...current, category] };
    });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag || productForm.tags.includes(tag)) return;
    setProductForm((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setProductForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const handleSaveAsIP = async () => {
    if (!isConnected) {
      setShowAuthPrompt(true);
      return;
    }

    if (!saveAsIPForm.name.trim()) {
      toast.error('Design name is required');
      return;
    }

    try {
      setSavingAsIP(true);

      const payload = {
        name: saveAsIPForm.name.trim(),
        description: saveAsIPForm.description.trim(),
        category: saveAsIPForm.category,
        tags: saveAsIPForm.tags,
        licensingFee: parseFloat(saveAsIPForm.licensingFee) || 2.5,
        imageUrl: null,
        edmDesignData: savedDesign,
        printfulProductId: selectedBlank?.catalogProductId,
        printfulTemplateId: savedDesign?.template_id,
      };

      const response = await fetch('/api/ip/save-design', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save design');

      toast.success('Design saved as Unlisted IP!', {
        description: 'Go to My IP to mint and list it.',
        action: {
          label: 'View My IP',
          onClick: () => router.push('/my-ip'),
        },
      });

      setShowSaveAsIPDialog(false);
      setSaveAsIPForm({
        name: '',
        description: '',
        category: 'artwork',
        licensingFee: '2.50',
        tags: [],
      });
    } catch (error) {
      console.error('Save as IP error:', error);
      toast.error(error.message || 'Failed to save design');
    } finally {
      setSavingAsIP(false);
    }
  };

  const handleSaveProduct = async () => {
    if (!isConnected) {
      setShowAuthPrompt(true);
      return;
    }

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

      const ipUsageMap = new Map();
      selectedIPs.forEach((ip) => {
        const existing = ipUsageMap.get(ip.id);
        if (existing) {
          existing.quantity += 1;
        } else {
          ipUsageMap.set(ip.id, {
            ipAssetId: ip.id,
            name: ip.name || 'IP Asset',
            licensingFee: ip.licensingFee || 0,
            quantity: 1,
            imageUrl: ip.imageUrl
          });
        }
      });

      const payload = {
        productId: editProduct?.id || undefined,
        externalProductId,
        printfulTemplateId: savedDesign?.template_id || null,
        catalogProductId: selectedBlank?.catalogProductId || editProduct?.catalogProductId,
        catalogProductName: selectedBlank?.name || editProduct?.catalogProductName,
        catalogVariantIds: savedDesign?.variant_ids || [],
        placements: savedDesign?.placements || [],
        title: productForm.title.trim(),
        description: productForm.description.trim(),
        price: parseFloat(productForm.price),
        categories: productForm.categories,
        tags: productForm.tags,
        ipUsages: Array.from(ipUsageMap.values()),
        baseProductCost: baseProductPrice,
        adminMarkup: adminMarkup,
      };

      const response = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save product');

      // Feedback on verification
      if (data.verificationStatus === 'corrected_by_server') {
        toast.warning('Product Saved with Adjustments', {
          description: data.message,
          duration: 6000
        });
      } else if (data.verificationStatus === 'verification_failed') {
        toast.info('Product Saved', {
          description: 'Note: Verification service was unavailable, but your product is safe.'
        });
      } else {
        toast.success(data.updated ? 'Product updated!' : 'Product created!');
      }
      
      // Hard Navigation to clear cache
      window.location.href = '/my-products';

    } catch (error) {
      console.error('Save product error:', error);
      toast.error(error.message || 'Failed to save product');
      setSaving(false);
    }
  };

  const handleConnectWallet = async () => {
    setShowAuthPrompt(false);
    try {
      await connect();
    } catch (error) {
      toast.error('Failed to connect wallet');
    }
  };

  const handleDiscardChanges = () => {
    if (confirm('Are you sure you want to discard all changes?')) {
      setSelectedIPs([]);
      setSavedDesign(null);
      setProductForm({
        title: '',
        description: '',
        price: '',
        categories: [],
        tags: [],
      });
      setStep('catalog');
      setSelectedBlank(null);
      toast.info('Changes discarded');
    }
  };

  // Filter catalog products
  const filteredProducts = catalogProducts.filter((product) => {
    const matchesSearch =
      !searchQuery ||
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.type?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      !selectedCategory ||
      product.allCategories?.some((c) =>
        c.toLowerCase().includes(selectedCategory.toLowerCase())
      ) ||
      product.mainCategory === selectedCategory ||
      product.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalLicensingCost = selectedIPs.reduce(
    (sum, ip) => sum + (ip.licensingFee || 0),
    0
  );

  const renderCatalogPicker = () => (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Choose Your Product
          </h1>
          <p className="text-muted-foreground mt-1">
            Select a blank product to start designing
          </p>
        </div>
        {!isConnected && (
          <Badge
            variant="outline"
            className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
          >
            <Info className="w-3 h-3 mr-1" />
            Connect wallet to save designs
          </Badge>
        )}
      </div>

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
          {categories.slice(0, 6).map((cat) => (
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

      {loadingCatalog && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading catalog...</span>
        </div>
      )}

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

      {!loadingCatalog && !catalogError && (
        <div className="grid gap-4 md:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredProducts.map((product) => (
            <Card
              key={product.catalogProductId}
              className="group hover:shadow-lg transition-all duration-200 overflow-hidden relative"
            >
              {/* Clickable Area for Selection */}
              <div 
                className="cursor-pointer"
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
                    
                    {/* Price Badge using Helper */}
                    <Badge variant="secondary" className="absolute bottom-2 right-2 text-xs shadow-sm">
                        from ${getProductPrice(product).toFixed(2)}
                    </Badge>
                </div>
                <CardContent className="p-3">
                    <h3 className="font-medium text-sm line-clamp-2">
                        {product.name}
                    </h3>
                    {product.variantCount > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                            {product.variantCount} variants
                        </p>
                    )}
                </CardContent>
              </div>

              {/* Info Button (Top Right) */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 bg-white/80 hover:bg-white text-muted-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                    e.stopPropagation(); 
                    setViewingBlank(product);
                }}
              >
                <Info className="h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {!loadingCatalog &&
        !catalogError &&
        filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Palette className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No products found matching your search
            </p>
          </div>
        )}
    </div>
  );

  const renderDesignStep = () => (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-none shrink-0 border-b bg-card px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (pfDesignMakerRef.current) {
                pfDesignMakerRef.current = null;
              }
              setStep('catalog');
              setSelectedBlank(null);
              setEdmNonce(null);
              setEdmReady(false);
              setSelectedIPs([]);
            }}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          {selectedBlank && (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-muted-foreground text-sm">Designing:</span>
              <Badge variant="secondary">{selectedBlank.name}</Badge>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isConnected ? (
            <Button variant="outline" size="sm" onClick={() => connect()}>
              <Wallet className="h-4 w-4 mr-2" />
              Connect to Save
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDiscardChanges}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Discard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSaveAsIPDialog(true)}
              >
                <FileDown className="h-4 w-4 mr-2" />
                Save as IP
              </Button>
              <Button size="sm" onClick={() => setStep('metadata')}>
                <Save className="h-4 w-4 mr-2" />
                Save Design
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="w-64 flex-shrink-0 hidden lg:block border-r bg-card/50 overflow-y-auto">
          <IPLibraryPanel
            onSelectIP={handleSelectIP}
            selectedIPs={selectedIPs}
            isConnected={isConnected}
          />
        </div>

        <div className="flex-1 relative bg-muted/30 min-h-0">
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
                  <Button
                    onClick={() =>
                      initializeEDM(
                        externalProductId,
                        selectedBlank?.catalogProductId
                      )
                    }
                  >
                    Retry
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Forced height container to ensure Printful script sees dimensions */}
          <div className="p-4 h-[calc(100vh-160px)]">
            <div
              id="edm-container"
              ref={edmContainerRef}
              className="w-full h-full bg-white rounded-lg shadow-lg overflow-hidden"
            />
          </div>

          <div className="absolute top-4 right-4 flex gap-2">
            {edmReady && (
              <Badge
                variant="outline"
                className="bg-green-500/10 text-green-600 border-green-500/30"
              >
                <CheckCircle className="w-3 h-3 mr-1" />
                Designer Ready
              </Badge>
            )}
          </div>
        </div>

        <div className="w-72 flex-shrink-0 hidden lg:block border-l bg-card/50 overflow-y-auto">
          <DesignPropertiesPanel
            selectedIPs={selectedIPs}
            onRemoveIP={handleRemoveIP}
            onUpdateIPQuantity={handleUpdateIPQuantity}
            baseProductPrice={baseProductPrice}
            adminMarkup={adminMarkup}
            productName={selectedBlank?.name || 'Product'}
          />
        </div>
      </div>

      <div className="lg:hidden border-t bg-card p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{selectedIPs.length} IP selected</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-green-600 font-medium">
              +${totalLicensingCost.toFixed(2)} licensing
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMetadataForm = () => (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => setStep('design')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Designer
        </Button>
      </div>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Product Details
        </h1>
        <p className="text-muted-foreground mt-1">
          Add information about your product
        </p>
      </div>

      {selectedIPs.length > 0 && (
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardContent className="p-4">
            <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Cost Breakdown
            </h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base Product:</span>
                <span>${baseProductPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  IP Licensing ({selectedIPs.length}×):
                </span>
                <span className="text-green-600">
                  ${totalLicensingCost.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-semibold pt-1 border-t">
                <span>Total Production Cost:</span>
                <span>
                  ${(baseProductPrice + totalLicensingCost).toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-2">
              Product Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Abstract Art Premium Tee"
              value={productForm.title}
              onChange={(e) =>
                setProductForm((prev) => ({ ...prev, title: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your product..."
              rows={3}
              value={productForm.description}
              onChange={(e) =>
                setProductForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Selling Price <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="29.99"
                className="pl-8"
                value={productForm.price}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    price: e.target.value,
                  }))
                }
              />
            </div>
            {productForm.price && parseFloat(productForm.price) > 0 && (
              <p className="text-xs text-muted-foreground">
                Your profit: $
                {(
                  parseFloat(productForm.price) -
                  baseProductPrice -
                  totalLicensingCost
                ).toFixed(2)}{' '}
                per sale
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Categories{' '}
              <span className="text-xs text-muted-foreground">
                (max {MAX_CATEGORIES})
              </span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={
                    productForm.categories.includes(cat)
                      ? 'default'
                      : 'outline'
                  }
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

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Tags{' '}
              <span className="text-xs text-muted-foreground">
                (unlimited)
              </span>
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTag}
              >
                Add
              </Button>
            </div>
            {productForm.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {productForm.tags.map((tag) => (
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

      {!isConnected && (
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-600">
                  Wallet Connection Required
                </p>
                <p className="text-sm text-muted-foreground">
                  Connect your wallet to save products
                </p>
              </div>
            </div>
            <Button onClick={() => connect()}>Connect Wallet</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderAuthPrompt = () => (
    <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
          <DialogDescription>
            You need to connect your wallet to save products and publish to your
            Aisle or the MetaWork Showroom.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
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
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowAuthPrompt(false)}>
            Continue Designing
          </Button>
          <Button onClick={handleConnectWallet}>
            <Wallet className="h-4 w-4 mr-2" />
            Connect Wallet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  const renderSaveAsIPDialog = () => (
    <Dialog open={showSaveAsIPDialog} onOpenChange={setShowSaveAsIPDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Design as IP Asset</DialogTitle>
          <DialogDescription>
            Save this design as an Unlisted IP. You can mint it later from My IP
            page to list it in the global library.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Design Name *</Label>
            <Input
              placeholder="e.g., Abstract Waves Pattern"
              value={saveAsIPForm.name}
              onChange={(e) =>
                setSaveAsIPForm((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Describe your design..."
              rows={2}
              value={saveAsIPForm.description}
              onChange={(e) =>
                setSaveAsIPForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={saveAsIPForm.category}
                onChange={(e) =>
                  setSaveAsIPForm((prev) => ({
                    ...prev,
                    category: e.target.value,
                  }))
                }
              >
                <option value="artwork">Artwork</option>
                <option value="pattern">Pattern</option>
                <option value="logo">Logo</option>
                <option value="illustration">Illustration</option>
                <option value="typography">Typography</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Licensing Fee ($)</Label>
              <Input
                type="number"
                step="0.25"
                min="0.50"
                value={saveAsIPForm.licensingFee}
                onChange={(e) =>
                  setSaveAsIPForm((prev) => ({
                    ...prev,
                    licensingFee: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowSaveAsIPDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveAsIP}
            disabled={savingAsIP || !saveAsIPForm.name}
          >
            {savingAsIP ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save as Unlisted IP
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <div className="flex-1 min-h-0">
        {loadingEditProduct ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading product...</span>
          </div>
        ) : (
          <>
            {step === 'catalog' && (
              <div className="h-full overflow-auto">
                {renderCatalogPicker()}
              </div>
            )}
            {step === 'design' && renderDesignStep()}
            {step === 'metadata' && (
              <div className="h-full overflow-auto">
                {renderMetadataForm()}
              </div>
            )}
          </>
        )}
      </div>
      {renderAuthPrompt()}
      {renderSaveAsIPDialog()}
      
      {/* Blank Product Details Dialog */}
      <BlankProductDetailsDialog 
        open={!!viewingBlank}
        onOpenChange={(open) => !open && setViewingBlank(null)}
        product={viewingBlank}
        onSelect={handleSelectBlank}
      />
    </div>
  );
}
