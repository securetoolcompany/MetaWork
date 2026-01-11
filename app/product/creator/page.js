'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Loader2, ArrowLeft, Save, AlertCircle, Library, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

// Sub-components
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected } = useWallet();
  const pfDesignMakerRef = useRef(null);

  // App State
  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  
  // Designer State
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  
  // Design & Metadata
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]); 
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // 1. Fetch Printful Catalog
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

  // 2. Load Printful SDK
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // 3. Asset Injection Logic
  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current || !edmReady) {
      return toast.error("Designer is still loading...");
    }
    const url = ip.imageUrl || ip.thumbnailUrl;
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    
    // Inject image directly into the active designer session
    pfDesignMakerRef.current.sendMessage({ 
      event: 'setUrlImageLayer', 
      imageUrl: fullUrl 
    });
    
    setSelectedIPs(prev => prev.find(i => i.id === ip.id) ? prev : [...prev, ip]);
    toast.success(`Added ${ip.name} to design`);
  };

  // 4. Designer Initialization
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
      
      if (!nonceRes.ok || !nonceJson.nonce) {
        throw new Error(nonceJson.error || 'Security handshake failed');
      }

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
        onReady: () => { 
          setEdmReady(true); 
          setEdmLoading(false); 
        },
        onError: (err) => { 
          setEdmError(err?.message); 
          setEdmLoading(false); 
        }
      });

      // Safety: Force clear spinner if iframe appears but onReady hangs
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
      {/* HEADER */}
      <div className="h-14 border-b flex items-center justify-between px-4 bg-card z-20">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => { setStep('catalog'); pfDesignMakerRef.current = null; }}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Exit
          </Button>
          <span className="text-sm font-medium text-muted-foreground hidden md:inline">
            {step === 'catalog' ? 'Product Catalog' : `Designing ${selectedBlank?.name}`}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {step === 'design' && edmReady && (
            <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
              <Save className="mr-2 h-4 w-4" /> Save Design
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {step === 'catalog' && (
          <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <h1 className="text-3xl font-bold mb-8 text-center">Start Creating</h1>
            {loadingCatalog ? (
              <div className="flex flex-col items-center justify-center p-20">
                <Loader2 className="animate-spin h-10 w-10 text-primary mb-4" />
                <p className="text-muted-foreground">Syncing Printful Catalog...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 max-w-7xl mx-auto">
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
        )}

        {step === 'design' && (
          <>
            {/* SIDEBAR: IP Library */}
            <aside className="w-80 border-r bg-card hidden lg:flex flex-col overflow-hidden">
              <div className="p-4 border-b">
                <h2 className="font-semibold flex items-center gap-2">
                  <Library className="h-4 w-4" /> Assets & IPs
                </h2>
                <p className="text-xs text-muted-foreground">Click an asset to add it to your design</p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <IPLibraryPanel 
                  onSelectIP={handleSelectIP} 
                  selectedIPs={selectedIPs} 
                  isConnected={isConnected} 
                />
              </div>
            </aside>

            {/* MAIN AREA: Designer */}
            <main className="flex-1 relative bg-muted/30">
              {edmLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 z-50">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="font-medium">Waking up the Design Maker...</p>
                </div>
              )}
              {edmError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-50 p-6 text-center">
                  <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                  <h3 className="text-lg font-bold mb-2">Something went wrong</h3>
                  <p className="text-muted-foreground mb-6 max-w-xs mx-auto">{edmError}</p>
                  <Button onClick={() => initializeEDM(externalProductId, selectedBlank.catalogProductId)}>
                    Restart Designer
                  </Button>
                </div>
              )}
              
              {/* Container for Printful Designer */}
              <div 
                id="printful-designer-container" 
                className="w-full h-full bg-white shadow-inner" 
                style={{ height: 'calc(100vh - 56px)' }}
              />

              {/* Mobile Drawer Trigger */}
              <div className="absolute bottom-4 left-4 lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="default" className="rounded-full shadow-lg">
                      <Plus className="mr-2 h-4 w-4" /> Add Assets
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 p-0">
                    <SheetTitle className="p-4 border-b">Asset Library</SheetTitle>
                    <IPLibraryPanel 
                      onSelectIP={handleSelectIP} 
                      selectedIPs={selectedIPs} 
                      isConnected={isConnected} 
                    />
                  </SheetContent>
                </Sheet>
              </div>
            </main>
          </>
        )}

        {step === 'metadata' && (
          <div className="flex-1 bg-muted/10 flex items-center justify-center p-6">
            <div className="bg-card border rounded-xl shadow-xl w-full max-w-md p-8 space-y-6">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Design Saved!</h1>
                <p className="text-sm text-muted-foreground">Complete your product details to publish.</p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Product Title</label>
                  <Input 
                    placeholder="e.g., Limited Edition Meta-Hoodie" 
                    value={productForm.title} 
                    onChange={e => setProductForm({...productForm, title: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Listing Price (USD)</label>
                  <Input 
                    type="number" 
                    placeholder="29.99" 
                    value={productForm.price} 
                    onChange={e => setProductForm({...productForm, price: e.target.value})} 
                  />
                </div>
              </div>

              <Button 
                className="w-full h-12 text-lg" 
                onClick={handleSaveProduct} 
                disabled={saving || !productForm.title || !productForm.price}
              >
                {saving ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Publishing...</>
                ) : (
                  'Publish Product'
                )}
              </Button>
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => setStep('design')}
                disabled={saving}
              >
                Back to Designer
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Initializing...</div>}>
      <ProductCreatorInner />
    </Suspense>
  );
}