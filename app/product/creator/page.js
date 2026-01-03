'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import Header from '@/components/layout/Header';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  Loader2, Search, Filter, X, Palette, Save, ArrowLeft, 
  Wallet, CheckCircle, AlertCircle, Tag, Layers, DollarSign,
  Grid3x3, Info, Upload, Image as ImageIcon, Trash2, Eye,
  FileDown, RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

const MAX_CATEGORIES = 3;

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

  const [step, setStep] = useState('catalog');
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmNonce, setEdmNonce] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);
<<<<<<< Updated upstream
  
  // IP Usage state - for tracking IP added to design
  const [selectedIPs, setSelectedIPs] = useState([]);
  
  // Product metadata form
=======
>>>>>>> Stashed changes
  const [productForm, setProductForm] = useState({
    title: '',
    description: '',
    price: '',
    categories: [],
    tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
<<<<<<< Updated upstream
  
  // Save Design as IP dialog
  const [showSaveAsIPDialog, setShowSaveAsIPDialog] = useState(false);
  const [saveAsIPForm, setSaveAsIPForm] = useState({
    name: '',
    description: '',
    category: 'artwork',
    licensingFee: '2.50',
    tags: []
  });
  const [savingAsIP, setSavingAsIP] = useState(false);
  
  // Edit mode: load existing product
=======
>>>>>>> Stashed changes
  const [editProduct, setEditProduct] = useState(null);
  const [loadingEditProduct, setLoadingEditProduct] = useState(false);
  
  // Pricing info
  const [baseProductPrice, setBaseProductPrice] = useState(0);
  const [adminMarkup, setAdminMarkup] = useState(0);

  useEffect(() => {
    fetchCatalog();
  }, []);

  useEffect(() => {
    if (editProductId) {
      loadProductForEdit(editProductId);
    }
  }, [editProductId]);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      script.onload = () => console.log('Printful EDM script loaded');
      script.onerror = (e) => console.error('Failed to load Printful EDM script:', e);
      document.head.appendChild(script);
      return () => {
<<<<<<< Updated upstream
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
=======
        if (script.parentNode) script.parentNode.removeChild(script);
>>>>>>> Stashed changes
      };
    }
  }, []);

  const fetchCatalog = async () => {
    try {
      setLoadingCatalog(true);
      setCatalogError(null);
<<<<<<< Updated upstream
      
      // Use the products-with-pricing endpoint for admin markup
      const response = await fetch('/api/printful/products-with-pricing');
=======
      const params = new URLSearchParams();
      params.set('all', 'true');
      const response = await fetch(`/api/printful/catalog?${params.toString()}`);
>>>>>>> Stashed changes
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
      const response = await fetch(`/api/metawork/products/create-from-edm?productId=${productId}`, {
        headers: { 'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load product');
      const product = data.product;
      setEditProduct(product);
<<<<<<< Updated upstream
      
=======
>>>>>>> Stashed changes
      setProductForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price?.toString() || '',
        categories: product.categories || [],
        tags: product.tags || []
      });
<<<<<<< Updated upstream
      
      setExternalProductId(product.externalProductId);
      
      if (product.catalogProductId) {
        const blank = catalogProducts.find(p => p.catalogProductId === product.catalogProductId);
        if (blank) {
          setSelectedBlank(blank);
          setBaseProductPrice(blank.effectivePrice || blank.basePrice || 0);
        }
      }
      
=======
      setExternalProductId(product.externalProductId);
      if (product.catalogProductId) {
        const blank = catalogProducts.find(p => p.catalogProductId === product.catalogProductId);
        if (blank) setSelectedBlank(blank);
      }
>>>>>>> Stashed changes
      if (product.externalProductId) {
        setStep('design');
        initializeEDM(product.externalProductId, product.catalogProductId);
      }
    } catch (error) {
      toast.error('Failed to load product for editing');
    } finally {
      setLoadingEditProduct(false);
    }
  };

  const handleSelectBlank = (product) => {
    setSelectedBlank(product);
<<<<<<< Updated upstream
    setBaseProductPrice(product.effectivePrice || product.basePrice || 0);
    setAdminMarkup(product.flatMarkup || 0);
    
=======
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
      
=======
>>>>>>> Stashed changes
      const response = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extProductId, externalCustomerId: accountAddress || null })
      });
      const data = await response.json();
<<<<<<< Updated upstream
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get EDM nonce');
      }
      
      const nonceString = typeof data.nonce === 'object' ? data.nonce.nonce : data.nonce;
      setEdmNonce(nonceString);
      
      const waitForScript = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
          const maxAttempts = 50;
          
=======
      if (!response.ok) throw new Error(data.error || 'Failed to get EDM nonce');
      const nonceString = typeof data.nonce === 'object' ? data.nonce.nonce : data.nonce;
      setEdmNonce(nonceString);

      const waitForScript = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
>>>>>>> Stashed changes
          const checkScript = () => {
            attempts++;
            if (window.PFDesignMaker) resolve(true);
            else if (attempts >= 50) reject(new Error('Printful script did not load'));
            else setTimeout(checkScript, 100);
          };
          checkScript();
        });
      };
<<<<<<< Updated upstream
      
      try {
        await waitForScript();
        
        if (edmContainerRef.current) {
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
=======

      await waitForScript();
      if (edmContainerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          elemId: 'edm-container',
          nonce: nonceString,
          externalProductId: extProductId,
          initProduct: { productId: catalogProductId },
          onTemplateSaved: handleEdmSave,
          onError: handleEdmError,
          onIframeLoaded: () => {
            setEdmReady(true);
            setEdmLoading(false);
          }
        });
>>>>>>> Stashed changes
      }
    } catch (error) {
      setEdmError(error.message);
      setEdmLoading(false);
    }
  };

  const handleEdmSave = useCallback((templateId) => {
    setSavedDesign({ template_id: templateId });
    setStep('metadata');
    toast.success('Design saved! Now add product details.');
  }, []);

  const handleEdmError = useCallback((error) => {
<<<<<<< Updated upstream
    console.error('EDM error:', error);
    const errorMessage = typeof error === 'object' 
      ? (error.message || error.data || JSON.stringify(error))
      : error;
    
=======
    const errorMessage = typeof error === 'object' ? (error.message || error.data || JSON.stringify(error)) : error;
>>>>>>> Stashed changes
    if (errorMessage?.includes('not whitelisted') || errorMessage?.includes('invalidOrigin')) {
      setEdmError('Domain not whitelisted. Please update Printful settings.');
    } else {
      toast.error('Design maker error: ' + errorMessage);
    }
  }, []);

  // Handle IP selection from library
  const handleSelectIP = (ip) => {
    setSelectedIPs(prev => [...prev, ip]);
    
    // Upload IP image to EDM (simulated - actual implementation depends on EDM API)
    if (pfDesignMakerRef.current && ip.imageUrl) {
      // The EDM should have an API to add an image
      // This would be called here to inject the IP image
      console.log('Would upload IP to EDM:', ip.name, ip.imageUrl);
    }
  };

  // Handle IP removal
  const handleRemoveIP = (ipId) => {
    setSelectedIPs(prev => {
      const index = prev.findIndex(ip => ip.id === ipId);
      if (index > -1) {
        const newList = [...prev];
        newList.splice(index, 1);
        return newList;
      }
      return prev;
    });
  };

  // Handle IP quantity change
  const handleUpdateIPQuantity = (ipId, delta) => {
    if (delta > 0) {
      // Add another instance
      const ip = selectedIPs.find(ip => ip.id === ipId);
      if (ip) {
        setSelectedIPs(prev => [...prev, ip]);
      }
    } else {
      // Remove one instance
      handleRemoveIP(ipId);
    }
  };

  const handleCategoryToggle = (category) => {
    setProductForm(prev => {
      const current = prev.categories;
      if (current.includes(category)) return { ...prev, categories: current.filter(c => c !== category) };
      if (current.length >= MAX_CATEGORIES) return prev;
      return { ...prev, categories: [...current, category] };
    });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag || productForm.tags.includes(tag)) return;
    setProductForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setProductForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

<<<<<<< Updated upstream
  // Save Design as Unlisted IP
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
        licensingFee: parseFloat(saveAsIPForm.licensingFee) || 2.50,
        imageUrl: null, // Would capture from EDM preview
        edmDesignData: savedDesign,
        printfulProductId: selectedBlank?.catalogProductId,
        printfulTemplateId: savedDesign?.template_id
      };

      const response = await fetch('/api/ip/save-design', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save design');
      }

      toast.success('Design saved as Unlisted IP!', {
        description: 'Go to My IP to mint and list it.',
        action: {
          label: 'View My IP',
          onClick: () => router.push('/my-ip')
        }
      });
      
      setShowSaveAsIPDialog(false);
      setSaveAsIPForm({
        name: '',
        description: '',
        category: 'artwork',
        licensingFee: '2.50',
        tags: []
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
      
      // Calculate IP usage data
      const ipUsageMap = new Map();
      selectedIPs.forEach(ip => {
        const existing = ipUsageMap.get(ip.id);
        if (existing) {
          existing.quantity += 1;
        } else {
          ipUsageMap.set(ip.id, {
            ipAssetId: ip.id,
            licensingFee: ip.licensingFee || 0,
            quantity: 1
          });
        }
      });
      
=======
  const handleSaveProduct = async () => {
    if (!isConnected) { setShowAuthPrompt(true); return; }
    if (!productForm.title.trim() || !productForm.price || parseFloat(productForm.price) <= 0) {
      toast.error('Please complete all required fields');
      return;
    }
    try {
      setSaving(true);
>>>>>>> Stashed changes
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
        tags: productForm.tags,
        ipUsages: Array.from(ipUsageMap.values()),
        baseProductCost: baseProductPrice,
        adminMarkup: adminMarkup
      };
      const response = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${document.cookie.split('auth_token=')[1]?.split(';')[0] || ''}`
        },
        body: JSON.stringify(payload)
      });
<<<<<<< Updated upstream

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save product');
      }

      toast.success(data.updated ? 'Product updated!' : 'Product created!');
=======
      if (!response.ok) throw new Error('Failed to save product');
      toast.success('Product saved!');
>>>>>>> Stashed changes
      router.push('/my-products');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

<<<<<<< Updated upstream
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
        tags: []
      });
      setStep('catalog');
      setSelectedBlank(null);
      toast.info('Changes discarded');
    }
  };

  // Filter catalog products
  const filteredProducts = catalogProducts.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.type?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || 
      product.allCategories?.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase())) ||
      product.mainCategory === selectedCategory ||
      product.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate total licensing cost
  const totalLicensingCost = selectedIPs.reduce((sum, ip) => sum + (ip.licensingFee || 0), 0);

  // Render catalog picker
=======
  const filteredProducts = catalogProducts.filter(product => {
    const matchesSearch = !searchQuery || product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || product.mainCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

>>>>>>> Stashed changes
  const renderCatalogPicker = () => (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Choose Your Product</h1>
          <p className="text-muted-foreground mt-1">Select a blank product to start designing</p>
        </div>
      </div>
<<<<<<< Updated upstream

=======
>>>>>>> Stashed changes
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant={selectedCategory ? 'outline' : 'default'} size="sm" onClick={() => setSelectedCategory('')}>All</Button>
          {categories.slice(0, 6).map(cat => (
            <Button key={cat} variant={selectedCategory === cat ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(cat)}>{cat}</Button>
          ))}
        </div>
      </div>
<<<<<<< Updated upstream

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
                {product.effectivePrice > 0 && (
                  <Badge variant="secondary" className="absolute bottom-2 right-2 text-xs">
                    ${product.effectivePrice?.toFixed(2)}
                  </Badge>
                )}
=======
      {loadingCatalog ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-4 md:gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredProducts.map((product) => (
            <Card key={product.catalogProductId} className="group cursor-pointer hover:shadow-lg transition-all overflow-hidden" onClick={() => handleSelectBlank(product)}>
              <div className="aspect-square relative bg-muted p-4">
                <img src={product.thumbnailUrl} alt={product.name} className="object-contain w-full h-full group-hover:scale-105 transition-transform" />
>>>>>>> Stashed changes
              </div>
              <CardContent className="p-3">
                <h3 className="font-medium text-sm line-clamp-2">{product.name}</h3>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

<<<<<<< Updated upstream
  // Render EDM design step with three-panel layout
  const renderDesignStep = () => (
    <div className="flex flex-col h-full">
      {/* Header bar with actions */}
      <div className="border-b bg-card px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => {
            if (pfDesignMakerRef.current) {
              pfDesignMakerRef.current = null;
            }
            setStep('catalog');
            setSelectedBlank(null);
            setEdmNonce(null);
            setEdmReady(false);
            setSelectedIPs([]);
          }}>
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
        
        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {!isConnected ? (
            <Button variant="outline" size="sm" onClick={() => connect()}>
              <Wallet className="h-4 w-4 mr-2" />
              Connect to Save
            </Button>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={handleDiscardChanges}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Discard
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowSaveAsIPDialog(true)}>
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

      {/* Three-panel layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel - IP Library */}
        <div className="w-64 flex-shrink-0 hidden lg:block">
          <IPLibraryPanel
            onSelectIP={handleSelectIP}
            selectedIPs={selectedIPs}
            isConnected={isConnected}
          />
        </div>

        {/* Center - EDM Editor */}
        <div className="flex-1 relative bg-muted/30">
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
          
          {/* EDM Container - centered and scaled */}
          <div className="h-full flex items-center justify-center p-4">
            <div 
              id="edm-container" 
              ref={edmContainerRef}
              className="w-full max-w-4xl h-full max-h-[700px] bg-white rounded-lg shadow-lg overflow-hidden"
              style={{ minHeight: '500px' }}
            />
          </div>

          {/* Status badges */}
          <div className="absolute top-4 right-4 flex gap-2">
            {edmReady && (
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                <CheckCircle className="w-3 h-3 mr-1" />
                Designer Ready
              </Badge>
            )}
          </div>
        </div>

        {/* Right panel - Design Properties */}
        <div className="w-72 flex-shrink-0 hidden lg:block">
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

      {/* Mobile: IP Usage summary bar */}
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
            <Button size="sm" variant="outline">
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>
=======
  const renderDesignStep = () => (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-none shrink-0 border-b bg-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => { pfDesignMakerRef.current = null; setStep('catalog'); }}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <span className="font-medium hidden sm:block">{selectedBlank?.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {edmReady && <Badge className="bg-green-500/10 text-green-600 border-green-500/30">Designer Ready</Badge>}
        </div>
      </div>

      <div className="flex-1 relative bg-muted min-h-0">
        {edmLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        )}
        {edmError && (
          <div className="absolute inset-0 flex items-center justify-center bg-background z-10 p-6">
            <Card className="max-w-md border-destructive text-center p-6">
              <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
              <p className="text-destructive mb-4">{edmError}</p>
              <Button onClick={() => initializeEDM(externalProductId, selectedBlank?.catalogProductId)}>Retry</Button>
            </Card>
          </div>
        )}
        <div id="edm-container" ref={edmContainerRef} className="absolute inset-0 w-full h-full" />
      </div>

      <div className="flex-none shrink-0 border-t bg-card p-3 text-center text-sm text-muted-foreground">
        Click "Save" in the designer when your design is finished.
>>>>>>> Stashed changes
      </div>
    </div>
  );

  const renderMetadataForm = () => (
<<<<<<< Updated upstream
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

      {/* Cost summary card */}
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
                <span className="text-muted-foreground">IP Licensing ({selectedIPs.length}×):</span>
                <span className="text-green-600">${totalLicensingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold pt-1 border-t">
                <span>Total Production Cost:</span>
                <span>${(baseProductPrice + totalLicensingCost).toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6 space-y-6">
=======
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 overflow-auto">
      <Button variant="ghost" size="sm" onClick={() => setStep('design')}><ArrowLeft className="h-4 w-4 mr-2" /> Back</Button>
      <Card>
        <CardHeader><CardTitle>Product Details</CardTitle></CardHeader>
        <CardContent className="space-y-6">
>>>>>>> Stashed changes
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input value={productForm.title} onChange={(e) => setProductForm(prev => ({ ...prev, title: e.target.value }))} />
          </div>
<<<<<<< Updated upstream

=======
>>>>>>> Stashed changes
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea rows={3} value={productForm.description} onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))} />
          </div>
<<<<<<< Updated upstream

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
            {productForm.price && parseFloat(productForm.price) > 0 && (
              <p className="text-xs text-muted-foreground">
                Your profit: ${(parseFloat(productForm.price) - baseProductPrice - totalLicensingCost).toFixed(2)} per sale
              </p>
            )}
          </div>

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
                <p className="font-medium text-yellow-600">Wallet Connection Required</p>
                <p className="text-sm text-muted-foreground">Connect your wallet to save products</p>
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

  // Save as IP dialog
  const renderSaveAsIPDialog = () => (
    <Dialog open={showSaveAsIPDialog} onOpenChange={setShowSaveAsIPDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Design as IP Asset</DialogTitle>
          <DialogDescription>
            Save this design as an Unlisted IP. You can mint it later from My IP page to list it in the global library.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Design Name *</Label>
            <Input
              placeholder="e.g., Abstract Waves Pattern"
              value={saveAsIPForm.name}
              onChange={(e) => setSaveAsIPForm(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Describe your design..."
              rows={2}
              value={saveAsIPForm.description}
              onChange={(e) => setSaveAsIPForm(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={saveAsIPForm.category}
                onChange={(e) => setSaveAsIPForm(prev => ({ ...prev, category: e.target.value }))}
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
                onChange={(e) => setSaveAsIPForm(prev => ({ ...prev, licensingFee: e.target.value }))}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowSaveAsIPDialog(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveAsIP} disabled={savingAsIP || !saveAsIPForm.name}>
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
    <div className="flex flex-col h-screen bg-background">
      <Header title="Product Creator" />
      
      <div className="flex-1 overflow-hidden">
        {loadingEditProduct && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading product...</span>
          </div>
        )}
        
        {!loadingEditProduct && step === 'catalog' && (
          <div className="h-full overflow-auto">
            {renderCatalogPicker()}
          </div>
        )}
        {!loadingEditProduct && step === 'design' && renderDesignStep()}
        {!loadingEditProduct && step === 'metadata' && (
          <div className="h-full overflow-auto">
            {renderMetadataForm()}
          </div>
        )}
      </div>

      {renderAuthPrompt()}
      {renderSaveAsIPDialog()}
=======
          <div className="space-y-2">
            <Label>Price ($) *</Label>
            <Input type="number" step="0.01" value={productForm.price} onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))} />
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-4 pb-10">
        <Button onClick={handleSaveProduct} disabled={saving}>{saving ? 'Saving...' : 'Create Product'}</Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <div className="flex-none shrink-0">
        <Header title="Product Creator" />
      </div>
      <div className="flex-1 min-h-0">
        {loadingEditProduct ? (
           <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : (
          <>
            {step === 'catalog' && <div className="h-full overflow-auto">{renderCatalogPicker()}</div>}
            {step === 'design' && renderDesignStep()}
            {step === 'metadata' && <div className="h-full overflow-auto">{renderMetadataForm()}</div>}
          </>
        )}
      </div>
      <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}>
        <DialogContent>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>Please connect your wallet to save your product design.</DialogDescription>
          <Button onClick={() => { setShowAuthPrompt(false); connect(); }} className="w-full">Connect Wallet</Button>
        </DialogContent>
      </Dialog>
>>>>>>> Stashed changes
    </div>
  );
}