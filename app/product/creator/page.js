'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft, Save, AlertCircle, Search } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';

export default function ProductCreatorPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading Creator...</div>}>
      <ProductCreatorInner />
    </Suspense>
  );
}

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected } = useWallet();
  const pfDesignMakerRef = useRef(null);

  // Core States
  const [step, setStep] = useState('catalog'); // Starts at 'catalog'
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Design States
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);

  // Form States
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // 1. LOAD CATALOG (Restored and Hardened)
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        console.log('[Catalog] Fetching products...');
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || 'Failed to fetch catalog');

        // Ensure we are setting an array
        const products = Array.isArray(data.products) ? data.products : [];
        setCatalogProducts(products);
        console.log('[Catalog] Successfully loaded', products.length, 'products');
      } catch (e) {
        console.error('[Catalog Error]', e);
        setCatalogError(e.message);
      } finally {
        setLoadingCatalog(false);
      }
    };

    fetchCatalog();
  }, []);

  // 2. EDM Script Loading
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // 3. EDM Initialization (Linear/Sync approach)
  const initializeEDM = async (extId, catId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);

      const res = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Security handshake failed');

      // Wait for script SDK
      const waitForPF = () => new Promise(res => {
        const check = () => { if (window.PFDesignMaker) res(); else setTimeout(check, 100); };
        check();
      });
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

  // Filtering Logic
  const filteredProducts = catalogProducts.filter(p => 
    p.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* STEP 1: CATALOG PICKER */}
      {step === 'catalog' && (
        <div className="flex-1 flex flex-col p-8 overflow-hidden">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Create a Product</h1>
            <p className="text-muted-foreground">Select a blank item to begin your design.</p>
          </div>

          <div className="relative mb-8 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search catalog..." 
              className="pl-10" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {loadingCatalog ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : catalogError ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-medium">{catalogError}</p>
              <Button onClick={() => window.location.reload()} className="mt-4">Retry Loading Catalog</Button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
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
            </div>
          )}
        </div>
      )}

      {/* STEP 2: DESIGNER */}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex justify-between bg-card items-center">
             <Button variant="ghost" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" />Back to Catalog</Button>
             <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="mr-2 h-4 w-4" />Save Design</Button>
          </div>
          <div className="flex-1 p-4 relative bg-muted/20">
             {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}
             <div id="printful-designer-container" className="w-full h-full bg-white rounded-lg shadow-2xl" />
          </div>
        </div>
      )}

      {/* STEP 3: METADATA */}
      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold">Finalize Product</h1>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Product Title</label>
              <Input placeholder="Cool T-Shirt" value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Selling Price ($)</label>
              <Input type="number" placeholder="25.00" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
            </div>
            <Button className="w-full" size="lg" onClick={async () => {
                // handleSaveProduct logic...
            }}>Create Product</Button>
          </div>
        </div>
      )}
    </div>
  );
}