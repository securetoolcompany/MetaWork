'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft, Save, AlertCircle, Search, Wallet, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import { Badge } from '@/components/ui/badge';

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Initializing Creator...</div>}>
      <ProductCreatorInner />
    </Suspense>
  );
}

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected, connect } = useWallet();
  const pfDesignMakerRef = useRef(null);

  // Workflow State
  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]); // Restored Categories
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All'); // Restored Filter State

  // Design/EDM State
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);

  // Form State
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // 1. Fetch Catalog & Categories
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load product catalog');
        
        setCatalogProducts(Array.isArray(data.products) ? data.products : []);
        setCategories(Array.isArray(data.categories) ? ['All', ...data.categories] : ['All']);
      } catch (e) {
        console.error('[Catalog Error]', e);
        setCatalogError(e.message);
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchCatalog();
  }, []);

  // 2. Load Printful Script
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  const waitForPF = () => new Promise(res => {
    const check = () => { if (window.PFDesignMaker) res(); else setTimeout(check, 100); };
    check();
  });

  const initializeEDM = async (extId, catId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      setEdmReady(false);

      const res = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress || null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Security handshake failed');

      await waitForPF();

      if (step !== 'design') return;
      const container = document.getElementById('printful-designer-container');
      if (!container) return;

      if (!pfDesignMakerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          nonce: json.nonce,
          container,
          origin: json.origin || window.location.origin,
          initProduct: { productId: catId },
          onTemplateSaved: (payload) => {
            setSavedDesign({
              template_id: payload.templateId,
              variant_ids: payload.variantIds,
              placements: payload.placements,
            });
            setStep('metadata');
          },
          onReady: () => { setEdmReady(true); setEdmLoading(false); },
          onError: (err) => { setEdmError(err?.message); setEdmLoading(false); }
        });
      }
    } catch (e) {
      setEdmError(e.message);
      setEdmLoading(false);
    }
  };

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 150);
    }
  }, [step, externalProductId, selectedBlank]);

  // 3. Filtering Logic (Search + Categories)
  const filteredProducts = catalogProducts.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.allCategories?.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const handleSaveProduct = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet to save products');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalProductId,
          catalogProductId: selectedBlank.catalogProductId,
          title: productForm.title,
          price: parseFloat(productForm.price),
          edmDesignData: savedDesign,
        }),
      });
      if (!res.ok) throw new Error('Failed to save product');
      toast.success('Product saved!');
      router.push('/my-products');
    } catch (e) {
      toast.error(e.message);
      setSaving(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* CATALOG STEP */}
      {step === 'catalog' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header Section */}
          <div className="p-8 pb-4 border-b bg-card/50">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Product Catalog</h1>
                <p className="text-muted-foreground">Select a high-quality blank to design your next asset.</p>
              </div>
              {!isConnected && (
                <Button onClick={connect} variant="outline" className="gap-2">
                  <Wallet className="h-4 w-4" /> Connect Wallet
                </Button>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Search Bar */}
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search products..." 
                  className="pl-10 bg-background" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Category Filter Pills */}
              <div className="flex gap-2 overflow-x-auto pb-2 w-full no-scrollbar">
                {categories.map((cat) => (
                  <Badge
                    key={cat}
                    variant={selectedCategory === cat ? "default" : "secondary"}
                    className="cursor-pointer whitespace-nowrap px-4 py-1.5"
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Catalog Content */}
          {loadingCatalog ? (
            <div className="flex-1 flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
          ) : catalogError ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-medium">{catalogError}</p>
              <Button onClick={() => window.location.reload()} className="mt-4">Retry</Button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-8 pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {filteredProducts.map(product => (
                  <BlankProductCard 
                    key={product.catalogProductId} 
                    product={product} 
                    onSelect={(p) => {
                      setSelectedBlank(p);
                      setExternalProductId(uuidv4());
                      setStep('design');
                    }} 
                  />
                ))}
              </div>
              {filteredProducts.length === 0 && (
                <div className="text-center py-20">
                  <LayoutGrid className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground font-medium">No products found in this category.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* DESIGN STEP */}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex justify-between bg-card items-center">
             <Button variant="ghost" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
             <div className="flex items-center gap-3">
               {edmReady && (
                 <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
                   <Save className="mr-2 h-4 w-4" /> Save Design
                 </Button>
               )}
             </div>
          </div>
          <div className="flex-1 p-4 relative bg-muted/20">
             {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}
             <div id="printful-designer-container" className="w-full h-full bg-white rounded-lg shadow-xl" />
          </div>
        </div>
      )}

      {/* METADATA STEP */}
      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setStep('design')}><ArrowLeft className="h-5 w-5" /></Button>
            <h1 className="text-3xl font-bold">Finalize Details</h1>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Product Title</label>
              <Input placeholder="Enter a name for your design" value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Selling Price (USD)</label>
              <Input type="number" placeholder="25.00" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
            </div>
            <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>
              {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Publish Product'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}