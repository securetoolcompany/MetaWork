'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, ArrowLeft, Save, AlertCircle, 
  Library, List, Info, Search, Filter, Tag, Check
} from 'lucide-react';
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
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  
  // Sidebar Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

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

  // 1. Fetch Catalog & Extract Categories
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
        
        setCatalogProducts(data.products || []);
        
        // Extract unique categories for the Sidebar
        const uniqueCats = new Set(['All']);
        data.products.forEach(p => {
          if (p.mainCategory) uniqueCats.add(p.mainCategory);
        });
        setCategories(Array.from(uniqueCats).sort());
        
      } catch (e) { toast.error(e.message); } finally { setLoadingCatalog(false); }
    };
    fetchCatalog();
  }, []);

  // Filter Logic
  const filteredProducts = catalogProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.mainCategory === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // 2. Load SDK
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // 3. Asset Injection
  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current || !edmReady) return toast.error("Designer not ready");
    const url = ip.imageUrl || ip.thumbnailUrl;
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    setSelectedIPs(prev => prev.find(i => i.id === ip.id) ? prev : [...prev, ip]);
    toast.success(`Added ${ip.name}`);
  };

  const handleRemoveIP = (id) => {
    setSelectedIPs(prev => prev.filter(i => i.id !== id));
  };

  // 4. Initialize Handshake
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

      // Safety timeout for spinner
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
          <>
            {/* CATALOG SIDEBAR FILTER */}
            <aside className="w-64 border-r bg-card hidden md:flex flex-col">
              <div className="p-4 border-b flex items-center gap-2 font-semibold">
                <Filter className="h-4 w-4" /> Filter Catalog
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                <div className="space-y-1">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
                        selectedCategory === cat 
                        ? 'bg-primary text-primary-foreground font-medium' 
                        : 'hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      {selectedCategory === cat && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* CATALOG MAIN CONTENT */}
            <main className="flex-1 overflow-y-auto flex flex-col">
              <div className="sticky top-0 bg-background/95 backdrop-blur z-20 border-b p-4">
                <div className="max-w-2xl relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search for blanks..." 
                    className="pl-10 h-10 w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-6 md:p-8">
                {loadingCatalog ? (
                  <div className="flex justify-center p-20"><Loader2 className="animate-spin h-10 w-10" /></div>
                ) : (
                  <>
                    <div className="mb-6 flex items-center justify-between">
                      <h2 className="text-xl font-bold flex items-center gap-2">
                         {selectedCategory} <Badge variant="secondary" className="ml-2">{filteredProducts.length}</Badge>
                      </h2>
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
                      {filteredProducts.map(p => (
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

                    {filteredProducts.length === 0 && (
                      <div className="py-20 text-center border rounded-xl bg-muted/10">
                        <Search className="h-10 w-10 mx-auto text-muted-foreground mb-4 opacity-20" />
                        <p className="text-muted-foreground font-medium">No matches found.</p>
                        <Button variant="link" onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}>
                          Reset all filters
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </main>
          </>
        )}

        {step === 'design' && (
          <>
            {/* PANEL 1: LEFT - ASSETS */}
            <aside className="w-72 border-r bg-card hidden xl:flex flex-col">
              <div className="p-4 border-b flex items-center gap-2 font-medium">
                <Library className="h-4 w-4 text-primary" /> Assets
              </div>
              <div className="flex-1 overflow-y-auto">
                <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
              </div>
            </aside>

            {/* PANEL 2: CENTER - DESIGNER */}
            <main className="flex-1 relative bg-muted/20">
              {edmLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 z-40">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-2" />
                  <p className="text-sm font-medium">Preparing Studio...</p>
                </div>
              )}
              <div id="printful-designer-container" className="w-full h-full bg-white" />
            </main>

            {/* PANEL 3: RIGHT - STATS */}
            <aside className="w-80 border-l bg-card hidden lg:flex flex-col">
              <div className="p-4 border-b flex items-center gap-2 font-medium">
                <Info className="h-4 w-4 text-primary" /> Properties
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={handleRemoveIP} product={selectedBlank} />
              </div>
            </aside>
          </>
        )}

        {step === 'metadata' && (
          <main className="flex-1 flex items-center justify-center bg-muted/10 p-4">
            <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-lg p-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Listing Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Title</label>
                  <Input 
                    placeholder="E.g. Vintage IP Hoodie" 
                    value={productForm.title} 
                    onChange={e => setProductForm({...productForm, title: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Retail Price (USD)</label>
                  <Input 
                    type="number" 
                    placeholder="29.99" 
                    value={productForm.price} 
                    onChange={e => setProductForm({...productForm, price: e.target.value})} 
                  />
                </div>
                <Button 
                  className="w-full h-12 mt-4" 
                  onClick={handleSaveProduct} 
                  disabled={saving || !productForm.title || !productForm.price}
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm & Publish'}
                </Button>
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
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
      <ProductCreatorInner />
    </Suspense>
  );
}