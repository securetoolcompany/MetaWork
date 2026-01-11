'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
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
import { DialogTitle } from '@/components/ui/dialog'; // Added for accessibility fix
import { 
  Loader2, ArrowLeft, Save, AlertCircle, Search, 
  Wallet, LayoutGrid, Library, Info, List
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
  
  // Use a ref for the container to avoid document.getElementById race conditions
  const containerRef = useRef(null);

  // Workflow State
  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Design & IP State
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

  // Load Catalog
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

  // Ensure Script is loaded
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
    // Kill existing instance if any
    if (pfDesignMakerRef.current) pfDesignMakerRef.current = null;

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

      // IMPORTANT: Verify the DOM ref is actually attached
      if (!containerRef.current) {
        console.error("EDM Container Ref is null. Retrying in 200ms...");
        setTimeout(() => initializeEDM(extId, catId), 200);
        return;
      }

      console.log("Initializing Printful Designer on:", containerRef.current);

      pfDesignMakerRef.current = new window.PFDesignMaker({
        nonce: json.nonce,
        container: containerRef.current, // Use Ref instead of ID to be safe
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
            console.error("Printful SDK Error:", err);
            setEdmError(err?.message || "Designer failed to load"); 
            setEdmLoading(false); 
        }
      });
    } catch (e) {
      setEdmError(e.message);
      setEdmLoading(false);
    }
  };

  // Trigger initialization ONLY when we are sure we are on the design step
  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      // Give React one extra tick to mount the div
      const timeout = setTimeout(() => {
        initializeEDM(externalProductId, selectedBlank.catalogProductId);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [step, externalProductId, selectedBlank]);

  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current) return toast.warning('Designer not ready');
    const fullUrl = (ip.imageUrl || ip.thumbnailUrl).startsWith('http') 
      ? (ip.imageUrl || ip.thumbnailUrl) 
      : `${window.location.origin}${ip.imageUrl || ip.thumbnailUrl}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    setSelectedIPs(prev => prev.some(i => i.id === ip.id) ? prev : [...prev, ip]);
  };

  const handleSaveProduct = async () => {
    if (!isConnected) return toast.error('Please connect wallet');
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
          ipUsages: selectedIPs.map(ip => ({ ipAssetId: ip.id, licensingFee: ip.licensingFee })) 
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Product saved!');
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
      {step === 'catalog' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 md:p-8 pb-4 border-b bg-card/50">
            <h1 className="text-2xl md:text-3xl font-bold mb-4">Product Catalog</h1>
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
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {filteredProducts.map(product => (
                <BlankProductCard key={product.catalogProductId} product={product} onSelect={(p) => { setSelectedBlank(p); setExternalProductId(uuidv4()); setStep('design'); }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b flex justify-between bg-card items-center shadow-sm z-10">
             <Button variant="ghost" size="sm" onClick={() => {
                 setStep('catalog');
                 if(pfDesignMakerRef.current) pfDesignMakerRef.current = null;
             }}><ArrowLeft className="mr-2 h-4 w-4" />Exit</Button>
             
             <div className="flex lg:hidden gap-2">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon"><Library className="h-4 w-4" /></Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-80 p-0">
                        <DialogTitle className="sr-only">IP Library</DialogTitle>
                        <IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} />
                    </SheetContent>
                </Sheet>
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon"><List className="h-4 w-4" /></Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-80 p-0">
                        <DialogTitle className="sr-only">Design Properties</DialogTitle>
                        <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} baseProductPrice={selectedBlank?.basePrice || 0} />
                    </SheetContent>
                </Sheet>
             </div>

             <div className="flex items-center gap-3">
               {edmReady && (
                 <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
                   <Save className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">Save</span>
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
               {/* THE MOUNTING POINT */}
               <div 
                id="printful-designer-container" 
                ref={containerRef} 
                className="w-full h-full bg-white rounded-lg shadow-2xl border" 
               />
             </div>

             <div className="w-80 border-l bg-card hidden lg:block overflow-y-auto">
               <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} baseProductPrice={selectedBlank?.basePrice || 0} />
             </div>
          </div>
        </div>
      )}

      {step === 'metadata' && (
        <div className="p-4 md:p-8 max-w-xl mx-auto space-y-8">
          <div className="flex items-center gap-4"><Button variant="ghost" size="icon" onClick={() => setStep('design')}><ArrowLeft className="h-5 w-5" /></Button><h1 className="text-2xl md:text-3xl font-bold">Details</h1></div>
          <div className="space-y-6">
            <div className="space-y-2"><label className="text-sm font-medium">Title</label><Input value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Price (USD)</label><Input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} /></div>
            <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : 'Publish Product'}</Button>
          </div>
        </div>
      )}
    </div>
  );
}