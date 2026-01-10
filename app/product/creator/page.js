'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';
import BlankProductDetailsDialog from '@/components/product-creator/BlankProductDetailsDialog';
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';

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
  'Apparel', 'T-Shirts', 'Hoodies', 'Hats', 'Accessories', 
  'Home & Living', 'Drinkware', 'Wall Art', 'Stickers', 
  'Phone Cases', 'Bags', 'Posters', 'Art Prints', 'Limited Edition',
];

// --- AUTH HELPERS ---
const getCookie = (name) => {
  if (typeof document === 'undefined') return '';
  return (
    document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(name + '='))
      ?.split('=')[1] || ''
  );
};

const getAuthHeaders = () => {
  const authToken = getCookie('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };
};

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

  const getProductPrice = (product) => {
    if (!product) return 0;
    if (product.effectivePrice) return parseFloat(product.effectivePrice);
    if (product.basePrice) return parseFloat(product.basePrice);
    
    if (product.variants && product.variants.length > 0) {
      const prices = product.variants
        .map((v) => parseFloat(v.price || v.retail_price || 0))
        .filter((p) => p > 0);
      
      if (prices.length > 0) return Math.min(...prices);
    }
    
    return 0; 
  };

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
      return () => { if (script.parentNode) script.parentNode.removeChild(script); };
    }
  }, []);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const timer = setTimeout(() => {
        if (!pfDesignMakerRef.current) {
          initializeEDM(externalProductId, selectedBlank.catalogProductId);
        }
      }, 100);
      return () => clearTimeout(timer);
    }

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
      const response = await fetch(`/api/metawork/products/create-from-edm?productId=${productId}`, {
        headers: getAuthHeaders(),
      });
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
        const blank = catalogProducts.find((p) => p.catalogProductId === product.catalogProductId);
        if (blank) {
          setSelectedBlank(blank);
          setBaseProductPrice(getProductPrice(blank));
        } else {
           setBaseProductPrice(product.baseProductCost || 0);
        }
      }
      if (product.externalProductId) setStep('design');
    } catch (error) {
      toast.error('Failed to load product for editing');
    } finally {
      setLoadingEditProduct(false);
    }
  };

  const handleSelectBlank = (product) => {
    setSelectedBlank(product);
    setEditProduct(null);
    setBaseProductPrice(getProductPrice(product));
    setAdminMarkup(product.flatMarkup || 0);
    setExternalProductId(uuidv4());
    setStep('design');
  };

  const initializeEDM = async (extProductId, catalogProductId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      setEdmReady(false);

      const response = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          externalProductId: extProductId,
          externalCustomerId: accountAddress || null,
        }),
      });
      
      if (!response.ok) throw new Error('Failed to generate design session security token');
      const { nonce, origin } = await response.json();

      const waitForScript = () => {
        return new Promise((resolve, reject) => {
          let attempts = 0;
          const checkScript = () => {
            attempts++;
            if (window.PFDesignMaker) resolve();
            else if (attempts >= 50) reject(new Error('Printful script did not load'));
            else setTimeout(checkScript, 100);
          };
          checkScript();
        });
      };

      await waitForScript();

      if (edmContainerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          nonce: nonce,
          container: document.getElementById('printful-designer-container'),
          origin: origin || window.location.origin, // Fixed origin for Vercel
          debug: process.env.NODE_ENV !== 'production',
          initProduct: { productId: catalogProductId },
          featureConfig: {
             custom_external_file_library: true,
             save_template_button: true,
             fullscreen_button: true,
             product_name_change: true,
             enable_all_placements: true,
          },
          onTemplateSaved: handleEdmSave,
          onError: handleEdmError,
          onReady: () => {
            setEdmReady(true);
            setEdmLoading(false);
          },
        });
      }
    } catch (error) {
      setEdmError(error.message);
      setEdmLoading(false);
      toast.error('Failed to initialize design maker');
    }
  };

  const handleEdmSave = useCallback((payload) => {
    setSavedDesign({
      template_id: payload.templateId,
      thumbnail_url: payload.previewUrl || payload.thumbnailUrl,
      variant_ids: payload.variantIds || [],
      placements: payload.placements || []
    });
    setStep('metadata');
  }, []);

  const handleEdmError = useCallback((error) => {
    const errorMessage = typeof error === 'object' ? error.message || error.data || JSON.stringify(error) : error;
    if (errorMessage?.includes('not whitelisted') || errorMessage?.includes('invalidOrigin')) {
      setEdmError('Domain not whitelisted. Please update Printful settings.');
    } else {
      toast.error('Design maker error: ' + (errorMessage || 'Unknown error'));
    }
  }, []);

  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current) {
        toast.warning('Designer not ready');
        return;
    }
    const rawUrl = ip.imageUrl || ip.thumbnailUrl;
    if (!rawUrl) return;
    const fullUrl = rawUrl.startsWith('http') ? rawUrl : `${window.location.origin}${rawUrl}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    setSelectedIPs((prev) => prev.some(item => item.id === ip.id) ? prev : [...prev, ip]);
  };

  const handleRemoveIP = (ipId) => {
    setSelectedIPs((prev) => prev.filter((ip) => ip.id !== ipId));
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
      if (current.includes(category)) return { ...prev, categories: current.filter((c) => c !== category) };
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
    setProductForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleSaveAsIP = async () => {
    if (!isConnected) { setShowAuthPrompt(true); return; }
    if (!saveAsIPForm.name.trim()) { toast.error('Design name is required'); return; }

    try {
      setSavingAsIP(true);
      const response = await fetch('/api/ip/save-design', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...saveAsIPForm,
          edmDesignData: savedDesign,
          printfulProductId: selectedBlank?.catalogProductId,
          printfulTemplateId: savedDesign?.template_id,
        }),
      });
      if (!response.ok) throw new Error('Failed to save design');
      toast.success('Design saved as Unlisted IP!');
      setShowSaveAsIPDialog(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingAsIP(false);
    }
  };

  const handleSaveProduct = async () => {
    if (!savedDesign?.template_id && !editProduct?.image) {
      toast.error('Please save your design in the Printful editor first');
      return;
    }
    if (!isConnected) { setShowAuthPrompt(true); return; }
    if (!productForm.title.trim() || !productForm.price) { toast.error('Title and Price required'); return; }

    try {
      setSaving(true);
      const ipUsageMap = new Map();
      selectedIPs.forEach((ip) => {
        const existing = ipUsageMap.get(ip.id);
        if (existing) existing.quantity += 1;
        else ipUsageMap.set(ip.id, { ipAssetId: ip.id, name: ip.name, licensingFee: ip.licensingFee, quantity: 1, imageUrl: ip.imageUrl });
      });

      const payload = {
        externalProductId,
        printfulTemplateId: savedDesign?.template_id || null,
        catalogProductId: selectedBlank?.catalogProductId || editProduct?.catalogProductId,
        catalogProductName: selectedBlank?.name || editProduct?.catalogProductName,
        catalogVariantIds: savedDesign?.variant_ids || [],
        placements: savedDesign?.placements || [],
        ...productForm,
        price: parseFloat(productForm.price),
        ipUsages: Array.from(ipUsageMap.values()),
        baseProductCost: baseProductPrice,
        adminMarkup: adminMarkup,
      };

      const response = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(editProduct ? { ...payload, productId: editProduct.id } : payload),
      });

      if (!response.ok) throw new Error('Failed to save product');
      toast.success('Product saved! Mockups are generating in the background.'); // Background workflow
      router.push('/my-products');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConnectWallet = async () => {
    setShowAuthPrompt(false);
    try { await connect(); } catch (error) { toast.error('Failed to connect wallet'); }
  };

  const handleDiscardChanges = () => {
    if (confirm('Discard all changes?')) {
      setStep('catalog');
      setSelectedBlank(null);
      setSelectedIPs([]);
      setSavedDesign(null);
    }
  };

  const filteredProducts = catalogProducts.filter((product) => {
    const matchesSearch = !searchQuery || product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || product.allCategories?.some((c) => c.toLowerCase().includes(selectedCategory.toLowerCase()));
    return matchesSearch && matchesCategory;
  });

  const totalLicensingCost = selectedIPs.reduce((sum, ip) => sum + (ip.licensingFee || 0), 0);

  const renderCatalogPicker = () => (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Choose Your Product</h1>
          <p className="text-muted-foreground">Select a blank product to start designing</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>
      </div>
      {loadingCatalog ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
      ) : (
        <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {filteredProducts.map((product) => (
            <BlankProductCard key={product.catalogProductId} product={product} onSelect={handleSelectBlank} onViewDetails={() => setViewingBlank(product)} />
          ))}
        </div>
      )}
    </div>
  );

  const renderDesignStep = () => (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="border-b bg-card px-4 py-2 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setStep('catalog')}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
        <div className="flex gap-2">
          {isConnected && (
            <>
              <Button variant="outline" size="sm" onClick={() => setShowSaveAsIPDialog(true)}><FileDown className="h-4 w-4 mr-2" />Save as IP</Button>
              <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="h-4 w-4 mr-2" />Save Design</Button>
            </>
          )}
        </div>
      </div>
      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r overflow-y-auto hidden lg:block"><IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} /></div>
        <div className="flex-1 relative bg-muted/30">
          {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10"><Loader2 className="h-12 w-12 animate-spin" /></div>}
          <div className="p-4 h-[calc(100vh-160px)]">
            <div id="printful-designer-container" ref={edmContainerRef} className="w-full h-full bg-white rounded-lg shadow-lg" />
          </div>
        </div>
        <div className="w-72 border-l overflow-y-auto hidden lg:block"><DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={handleRemoveIP} onUpdateIPQuantity={handleUpdateIPQuantity} baseProductPrice={baseProductPrice} product={selectedBlank} /></div>
      </div>
    </div>
  );

  const renderMetadataForm = () => (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => setStep('design')}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
      <h1 className="text-3xl font-bold">Product Details</h1>
      <Card><CardContent className="p-6 space-y-4">
        <div className="space-y-2"><Label>Title *</Label><Input value={productForm.title} onChange={(e) => setProductForm({...productForm, title: e.target.value})} /></div>
        <div className="space-y-2"><Label>Description</Label><Textarea value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} /></div>
        <div className="space-y-2"><Label>Selling Price ($) *</Label><Input type="number" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} /></div>
      </CardContent></Card>
      <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : 'Create Product'}</Button>
    </div>
  );

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="flex-1 overflow-hidden">
        {step === 'catalog' && renderCatalogPicker()}
        {step === 'design' && renderDesignStep()}
        {step === 'metadata' && renderMetadataForm()}
      </div>
      <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}><DialogContent><DialogHeader><DialogTitle>Connect Wallet</DialogTitle></DialogHeader><Button onClick={handleConnectWallet}>Connect</Button></DialogContent></Dialog>
      {showSaveAsIPDialog && renderSaveAsIPDialog()}
      <BlankProductDetailsDialog open={!!viewingBlank} onOpenChange={(open) => !open && setViewingBlank(null)} product={viewingBlank} onSelect={handleSelectBlank} />
    </div>
  );
}