'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';

// Panels and Components
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { 
  Loader2, ArrowLeft, Save, AlertCircle, Search, 
  Wallet, Library, List
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Initializing MetaWork Creator...</div>}>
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
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Design State
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]); 

  // Form State
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // 1. Fetch Catalog
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
        setCatalogProducts(Array.isArray(data.products) ? data.products : []);
        setCategories(Array.isArray(data.categories) ? ['All', ...data.categories] : ['All']);
      } catch (e) {
        setCatalogError(e.message);
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchCatalog();
  }, []);

  // 2. Load Printful SDK Script
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // 3. Robust Initialization with Polling & Nonce String fix
  const initializeEDM = useCallback(async (extId, catId) => {
    setEdmLoading(true);
    setEdmError(null);
    setEdmReady(false);

    try {
      // Step A: Security Handshake
      const nonceRes = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress || null }),
      });
      const nonceJson = await nonceRes.json();
      
      // FIXED: Ensure we extract the nonce string from the response object
      if (!nonceRes.ok || !nonceJson.nonce) {
        throw new Error(nonceJson.error || 'Invalid security token received');
      }
      const nonceString = nonceJson.nonce;

      // Step B: Polling for DOM Element presence to prevent appendChild error
      const startTime = Date.now();
      const poll = async (resolve, reject) => {
        const el = document.getElementById('printful-designer-container');
        const sdk = window.PFDesignMaker;
        if (el && sdk) resolve({ el, sdk });
        else if (Date.now() - startTime > 5000) reject(new Error(!el ? 'Designer container missing' : 'SDK failed to load'));
        else setTimeout(() => poll(resolve, reject), 200);
      };

      const { el, sdk } = await new Promise(poll);
      if (pfDesignMakerRef.current) pfDesignMakerRef.current = null;

      // Step C: Initialize using elemId
      pfDesignMakerRef.current = new sdk({
        elemId: 'printful-designer-container', 
        nonce: nonceString, // ✅ Fixed: Passing string, not object
        origin: nonceJson.origin || window.location.origin,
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
        onError: (err) => { 
          setEdmError(err?.message || 'Printful internal error'); 
          setEdmLoading(false); 
        }
      });
    } catch (e) {
      console.error('[EDM INIT ERROR]', e);
      setEdmError(e.message);
      setEdmLoading(false);
    }
  }, [accountAddress]);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const t = setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 150);
      return () => clearTimeout(t);
    }
  }, [step, externalProductId, selectedBlank, initializeEDM]);

  // Handlers
  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current || !edmReady) return;
    const url = ip.imageUrl || ip.thumbnailUrl;
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    setSelectedIPs(prev => prev.find(i => i.id === ip.id) ? prev : [...prev, ip]);
  };

  const handleSaveProduct = async () => {
    if (!isConnected) return toast.error('Connect wallet');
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
          // RESTORED: Track licensing fees for backend
          ipUsages: selectedIPs.map(ip => ({ ipAssetId: ip.id, licensingFee: ip.licensingFee || 0 }))
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success('Saved! Generating mockups...');
      router.push('/my-products');
    } catch (e) {
      toast.error(e.message);
      setSaving(false);
    }
  };

  const filteredProducts = catalogProducts.filter(p => 
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (selectedCategory === 'All' || p.allCategories?.includes(selectedCategory))
  );

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* STEP 1: CATALOG */}
      {step === 'catalog' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 md:p-8 border-b bg-card">
            <h1 className="text-2xl font-bold mb-4">Product Catalog</h1>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search catalog..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {categories.map(cat => (
                  <Badge key={cat} variant={selectedCategory === cat ? "default" : "secondary"} className="cursor-pointer whitespace-nowrap" onClick={() => setSelectedCategory(cat)}>{cat}</Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            {loadingCatalog ? <div className="flex justify-center p-10"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div> :
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {filteredProducts.map(p => (
                  <BlankProductCard key={p.catalogProductId} product={p} onSelect={(prod) => { setSelectedBlank(prod); setExternalProductId(uuidv4()); setStep('design'); }} />
                ))}
              </div>
            }
          </div>
        </div>
      )}

      {/* STEP 2: DESIGN EDITOR */}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex justify-between bg-card items-center shadow-sm z-10">
            <Button variant="ghost" size="sm" onClick={() => { setStep('catalog'); pfDesignMakerRef.current = null; }}><ArrowLeft className="mr-2 h-4 w-4" />Exit</Button>
            
            <div className="flex lg:hidden gap-2">
              <Sheet>
                <SheetTrigger asChild><Button variant="outline" size="icon"><Library className="h-4 w-4" /></Button></SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetTitle className="sr-only">IP Library</SheetTitle> {/* Accessibility Fix */}
                  <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
                </SheetContent>
              </Sheet>
              <Sheet>
                <SheetTrigger asChild><Button variant="outline" size="icon"><List className="h-4 w-4" /></Button></SheetTrigger>
                <SheetContent side="right" className="w-80 p-0">
                  <SheetTitle className="sr-only">Properties</SheetTitle> {/* Accessibility Fix */}
                  <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} />
                </SheetContent>
              </Sheet>
            </div>

            {edmReady && <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="mr-2 h-4 w-4" />Save Design</Button>}
          </div>

          <div className="flex-1 flex overflow-hidden">
            <aside className="w-72 border-r bg-card hidden lg:block overflow-y-auto">
              <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
            </aside>

            <main className="flex-1 p-4 relative bg-muted/20">
              {edmLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 z-50">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-2" />
                  <p className="text-sm font-medium">Connecting to Printful...</p>
                </div>
              )}
              {edmError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-50 p-6 text-center">
                  <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                  <p className="text-destructive font-semibold mb-4">{edmError}</p>
                  <Button onClick={() => initializeEDM(externalProductId, selectedBlank.catalogProductId)}>Retry Connection</Button>
                </div>
              )}
              <div id="printful-designer-container" className="w-full h-full bg-white rounded-lg shadow-2xl border" style={{ minHeight: '500px' }} />
            </main>

            <aside className="w-80 border-l bg-card hidden lg:block overflow-y-auto">
              <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} />
            </aside>
          </div>
        </div>
      )}

      {/* STEP 3: METADATA */}
      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-6 bg-card rounded-lg mt-8 shadow-sm border">
          <h1 className="text-2xl font-bold">Final Details</h1>
          <p className="text-muted-foreground text-sm">Give your product a title and set your selling price.</p>
          <div className="space-y-4">
            <Input placeholder="Product Title" value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} />
            <Input type="number" placeholder="Selling Price (USD)" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
            <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>
              {saving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              {saving ? 'Saving...' : 'Publish Product'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}