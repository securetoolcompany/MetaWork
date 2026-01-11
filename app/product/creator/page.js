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
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DialogTitle } from '@/components/ui/dialog';
import { 
  Loader2, ArrowLeft, Save, AlertCircle, Search, 
  Wallet, LayoutGrid, Library, List
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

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
  const containerRef = useRef(null);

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

  // 2. EDM Initialization with Exponential Backoff
  const waitForPF = () => new Promise(res => {
    const check = () => { if (window.PFDesignMaker) res(); else setTimeout(check, 100); };
    check();
  });

  const initializeEDM = useCallback(async (extId, catId, attempt = 1) => {
    try {
      if (attempt === 1) {
        setEdmLoading(true);
        setEdmError(null);
        setEdmReady(false);
        pfDesignMakerRef.current = null;
      }

      const domElement = document.getElementById('printful-designer-container');
      
      if (!domElement && attempt <= 3) {
        setTimeout(() => initializeEDM(extId, catId, attempt + 1), 250 * attempt);
        return;
      }

      if (!domElement) throw new Error('Designer container not found in DOM.');

      const res = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress || null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Security handshake failed');

      await waitForPF();

      pfDesignMakerRef.current = new window.PFDesignMaker({
        nonce: json.nonce,
        container: domElement,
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
        onReady: () => { 
          setEdmReady(true); 
          setEdmLoading(false); 
        },
        onError: (err) => { 
          setEdmError(err?.message || "Designer failed to load"); 
          setEdmLoading(false); 
        }
      });
    } catch (e) {
      setEdmError(e.message);
      setEdmLoading(false);
    }
  }, [accountAddress]);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const timeout = setTimeout(() => {
        initializeEDM(externalProductId, selectedBlank.catalogProductId);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [step, externalProductId, selectedBlank, initializeEDM]);

  // 3. IP Management Logic (Restored)
  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current) return toast.warning('Designer not ready');
    const imageUrl = ip.imageUrl || ip.thumbnailUrl;
    if (!imageUrl) return toast.error('Invalid IP Asset Image');

    const fullUrl = imageUrl.startsWith('http') ? imageUrl : `${window.location.origin}${imageUrl}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    
    setSelectedIPs(prev => {
      if (prev.find(i => i.id === ip.id)) return prev;
      return [...prev, ip];
    });
    toast.success(`${ip.name || 'Asset'} added to design`);
  };

  // 4. Save Logic (Licensing data restored)
  const handleSaveProduct = async () => {
    if (!isConnected) return toast.error('Please connect wallet');
    if (!productForm.title || !productForm.price) return toast.error('Title and Price are required');
    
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
          // RESTORED: Vital for IP revenue sharing logic
          ipUsages: selectedIPs.map(ip => ({ 
            ipAssetId: ip.id, 
            licensingFee: ip.licensingFee || 0 
          }))
        }),
      });
      if (!res.ok) throw new Error('Failed to initiate product creation');
      
      toast.success('Product saved! Generating mockups...');
      router.push('/my-products');
    } catch (e) {
      toast.error(e.message);
      setSaving(false);
    }
  };

  const filteredProducts = catalogProducts.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.allCategories?.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* STEP 1: CATALOG */}
      {step === 'catalog' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 md:p-8 pb-4 border-b bg-card/50">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Product Catalog</h1>
              {!isConnected && <Button onClick={connect} variant="outline" size="sm" className="gap-2"><Wallet className="h-4 w-4" /> Connect</Button>}
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => (
                  <Badge key={cat} variant={selectedCategory === cat ? "default" : "secondary"} className="cursor-pointer whitespace-nowrap" onClick={() => setSelectedCategory(cat)}>{cat}</Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            {catalogError && <div className="p-4 mb-6 rounded-lg bg-destructive/10 text-destructive flex items-center gap-2"><AlertCircle className="h-4 w-4" /> {catalogError}</div>}
            {loadingCatalog ? (
              <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {filteredProducts.map(product => (
                  <BlankProductCard key={product.catalogProductId} product={product} onSelect={(p) => { 
                    setSelectedBlank(p); setExternalProductId(uuidv4()); setStep('design'); 
                  }} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: DESIGN EDITOR (Restored Panels & Mobile Sheets) */}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex justify-between bg-card items-center shadow-sm z-10">
             <Button variant="ghost" size="sm" onClick={() => { setStep('catalog'); pfDesignMakerRef.current = null; }}><ArrowLeft className="mr-2 h-4 w-4" />Exit</Button>
             
             {/* Mobile Responsive Sheets */}
             <div className="flex lg:hidden gap-2">
                <Sheet>
                    <SheetTrigger asChild><Button variant="outline" size="icon"><Library className="h-4 w-4" /></Button></SheetTrigger>
                    <SheetContent side="left" className="w-80 p-0">
                        <DialogTitle className="sr-only">IP Library</DialogTitle>
                        <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
                    </SheetContent>
                </Sheet>
                <Sheet>
                    <SheetTrigger asChild><Button variant="outline" size="icon"><List className="h-4 w-4" /></Button></SheetTrigger>
                    <SheetContent side="right" className="w-80 p-0">
                        <DialogTitle className="sr-only">Design Properties</DialogTitle>
                        <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} />
                    </SheetContent>
                </Sheet>
             </div>

             <div className="flex items-center gap-3">
               {edmReady && (
                 <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
                   <Save className="mr-2 h-4 w-4" /> Save Design
                 </Button>
               )}
             </div>
          </div>

          <div className="flex-1 flex overflow-hidden">
             <div className="w-72 border-r bg-card hidden lg:block overflow-y-auto">
               <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
             </div>

             <div className="flex-1 p-2 md:p-4 relative bg-muted/20">
               {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}
               
               {/* RESTORED: Error Overlay with Retry */}
               {edmError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/90 z-50 p-6 text-center">
                    <div className="max-w-sm">
                      <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                      <p className="text-destructive font-medium mb-4">{edmError}</p>
                      <Button onClick={() => initializeEDM(externalProductId, selectedBlank.catalogProductId)}>Retry Load</Button>
                    </div>
                  </div>
               )}

               <div id="printful-designer-container" className="w-full h-full bg-white rounded-lg shadow-2xl border" />
             </div>

             <div className="w-80 border-l bg-card hidden lg:block overflow-y-auto">
               <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} />
             </div>
          </div>
        </div>
      )}

      {/* STEP 3: METADATA */}
      {step === 'metadata' && (
        <div className="p-4 md:p-8 max-w-xl mx-auto space-y-8">
          <div className="flex items-center gap-4"><Button variant="ghost" size="icon" onClick={() => setStep('design')}><ArrowLeft className="h-5 w-5" /></Button><h1 className="text-2xl md:text-3xl font-bold">Product Details</h1></div>
          <div className="space-y-6">
            <div className="space-y-2"><label className="text-sm font-medium">Title</label><Input value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Price (USD)</label><Input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} /></div>
            <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : 'Confirm & Create'}</Button>
          </div>
        </div>
      )}
    </div>
  );
}