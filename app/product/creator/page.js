'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Loader2, ArrowLeft, Save, AlertCircle, Library, List, Info } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

// Sub-components
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected } = useWallet();
  const pfDesignMakerRef = useRef(null);

  // App & Catalog State
  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  
  // Designer State
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  
  // Design & IP Tracking
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]); 
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // 1. Fetch Catalog
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
        setCatalogProducts(data.products || []);
      } catch (e) { toast.error(e.message); } finally { setLoadingCatalog(false); }
    };
    fetchCatalog();
  }, []);

  // 2. Load SDK
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // 3. Asset Management
  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current || !edmReady) return toast.error("Designer not ready");
    
    const url = ip.imageUrl || ip.thumbnailUrl;
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    
    pfDesignMakerRef.current.sendMessage({ 
      event: 'setUrlImageLayer', 
      imageUrl: fullUrl 
    });
    
    // Add to the tracking list for the third panel
    setSelectedIPs(prev => prev.find(i => i.id === ip.id) ? prev : [...prev, ip]);
    toast.success(`Injected ${ip.name}`);
  };

  const handleRemoveIP = (id) => {
    setSelectedIPs(prev => prev.filter(i => i.id !== id));
  };

  // 4. Initialize
  const initializeEDM = useCallback(async (extId, catId) => {
    setEdmLoading(true);
    setEdmError(null);
    setEdmReady(false);

    try {
      const nonceRes = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress }),
      });
      const nonceJson = await nonceRes.json();
      
      if (!nonceRes.ok || !nonceJson.nonce) throw new Error(nonceJson.error || 'Handshake failed');

      const startTime = Date.now();
      const poll = async (resolve, reject) => {
        const el = document.getElementById('printful-designer-container');
        const sdk = window.PFDesignMaker;
        if (el && sdk) resolve({ el, sdk });
        else if (Date.now() - startTime > 5000) reject(new Error('Mount timeout'));
        else setTimeout(() => poll(resolve, reject), 200);
      };

      const { sdk } = await new Promise(poll);

      pfDesignMakerRef.current = new sdk({
        elemId: 'printful-designer-container',
        nonce: String(nonceJson.nonce),
        externalProductId: extId, 
        initProduct: { productId: catId },
        onTemplateSaved: (payload) => {
          setSavedDesign({ 
            template_id: payload.templateId, 
            variant_ids: payload.variantIds, 
            placements: payload.placements 
          });
          setStep('metadata');
        },
        onReady: () => { setEdmReady(true); setEdmLoading(false); },
        onError: (err) => { setEdmError(err?.message); setEdmLoading(false); }
      });

      setTimeout(() => {
        if (document.querySelector('#printful-designer-container iframe')) {
          setEdmLoading(false);
          setEdmReady(true);
        }
      }, 4500);

    } catch (e) { 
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
          ipUsages: selectedIPs.map(ip => ({ ipAssetId: ip.id }))
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      router.push('/my-products');
    } catch (e) { toast.error(e.message); setSaving(false); }
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* GLOBAL HEADER */}
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => { setStep('catalog'); pfDesignMakerRef.current = null; }}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Exit
          </Button>
          <div className="h-4 w-[1px] bg-border hidden md:block" />
          <h1 className="text-sm font-semibold truncate max-w-[200px]">
            {step === 'catalog' ? 'Metawork Creator' : selectedBlank?.name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {step === 'design' && edmReady && (
            <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
              <Save className="mr-2 h-4 w-4" /> Save Design
            </Button>
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {step === 'catalog' && (
          <main className="flex-1 overflow-y-auto p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Select a Base Product</h2>
                <p className="text-muted-foreground">Pick a blank to start applying your IP assets</p>
              </div>
              {loadingCatalog ? (
                <div className="flex justify-center p-20"><Loader2 className="animate-spin h-10 w-10" /></div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {catalogProducts.map(p => (
                    <BlankProductCard 
                      key={p.catalogProductId} 
                      product={p} 
                      onSelect={(prod) => { 
                        setSelectedBlank(prod); 
                        setExternalProductId(uuidv4()); 
                        setStep('design'); 
                      }} 
                    />
                  ))}
                </div>
              )}
            </div>
          </main>
        )}

        {step === 'design' && (
          <>
            {/* PANEL 1: LEFT - IP ASSETS */}
            <aside className="w-72 border-r bg-card hidden xl:flex flex-col">
              <div className="p-4 border-b flex items-center gap-2 font-medium">
                <Library className="h-4 w-4 text-primary" /> Asset Library
              </div>
              <div className="flex-1 overflow-y-auto">
                <IPLibraryPanel 
                  onSelectIP={handleSelectIP} 
                  selectedIPs={selectedIPs} 
                  isConnected={isConnected} 
                />
              </div>
            </aside>

            {/* PANEL 2: CENTER - DESIGNER */}
            <main className="flex-1 relative bg-muted/20">
              {edmLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 z-40">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-2" />
                  <p className="text-sm font-medium">Loading Workspace...</p>
                </div>
              )}
              {edmError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-40 p-6 text-center">
                  <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                  <p className="text-destructive font-bold mb-4">{edmError}</p>
                  <Button onClick={() => initializeEDM(externalProductId, selectedBlank.catalogProductId)}>Retry</Button>
                </div>
              )}
              <div id="printful-designer-container" className="w-full h-full bg-white" />
            </main>

            {/* PANEL 3: RIGHT - PROPERTIES & TRACKING */}
            <aside className="w-80 border-l bg-card hidden lg:flex flex-col">
              <div className="p-4 border-b flex items-center gap-2 font-medium">
                <Info className="h-4 w-4 text-primary" /> Design Details
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <DesignPropertiesPanel 
                  selectedIPs={selectedIPs} 
                  onRemoveIP={handleRemoveIP}
                  product={selectedBlank}
                />
              </div>
            </aside>

            {/* MOBILE NAVIGATION */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="sm" className="rounded-full shadow-lg border">
                    <Library className="mr-2 h-4 w-4" /> Assets
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetTitle className="p-4 border-b">Assets</SheetTitle>
                  <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
                </SheetContent>
              </Sheet>
              
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="sm" variant="secondary" className="rounded-full shadow-lg border">
                    <List className="mr-2 h-4 w-4" /> Tracking
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 p-0">
                  <SheetTitle className="p-4 border-b">Design Stats</SheetTitle>
                  <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={handleRemoveIP} product={selectedBlank} />
                </SheetContent>
              </Sheet>
            </div>
          </>
        )}

        {step === 'metadata' && (
          <main className="flex-1 flex items-center justify-center p-6 bg-muted/10">
            <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-lg p-8">
              <h2 className="text-2xl font-bold mb-2 text-center">Finalize Listing</h2>
              <p className="text-muted-foreground text-center mb-8">Set your market details before publishing.</p>
              
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Listing Title</label>
                  <Input 
                    placeholder="Enter product name..." 
                    value={productForm.title} 
                    onChange={e => setProductForm({...productForm, title: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Retail Price (USD)</label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    value={productForm.price} 
                    onChange={e => setProductForm({...productForm, price: e.target.value})} 
                  />
                </div>
                
                <div className="pt-4 space-y-3">
                  <Button 
                    className="w-full h-12" 
                    onClick={handleSaveProduct} 
                    disabled={saving || !productForm.title || !productForm.price}
                  >
                    {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...</> : 'Publish to Marketplace'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full" 
                    onClick={() => setStep('design')}
                    disabled={saving}
                  >
                    Return to Designer
                  </Button>
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading Application...</div>}>
      <ProductCreatorInner />
    </Suspense>
  );
}