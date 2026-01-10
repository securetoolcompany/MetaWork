'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { BlankProductCard } from '@/components/product-creator/BlankProductCard';

export default function ProductCreatorPage() {
  return ( <Suspense fallback={null}> <ProductCreatorInner /> </Suspense> );
}

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected } = useWallet();
  const pfDesignMakerRef = useRef(null);
  const [step, setStep] = useState('catalog');
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
    fetchCatalog();
  }, []);

  const fetchCatalog = async () => {
    try {
      const res = await fetch('/api/printful/products-with-pricing');
      const data = await res.json();
      setCatalogProducts(data.products || []);
    } catch (e) { toast.error("Catalog failed to load"); }
  };

  const waitForPF = () => new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      attempts++;
      if (window.PFDesignMaker) return resolve();
      if (attempts > 50) return reject(new Error('Printful SDK timed out'));
      setTimeout(check, 100);
    };
    check();
  });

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
      if (!res.ok) throw new Error(json.error || 'Security check failed');

      await waitForPF(); // Ensure SDK script is ready

      if (step !== 'design') return;
      const container = document.getElementById('printful-designer-container');
      if (!container) return; // Prevent appendChild of null error

      if (!pfDesignMakerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          nonce: json.nonce,
          container: container,
          origin: json.origin || window.location.origin,
          debug: true,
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
          onError: (err) => { setEdmError(err?.message || 'Designer error'); setEdmLoading(false); }
        });
      }
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  };

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const timer = setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 150);
      return () => clearTimeout(timer);
    }
  }, [step, externalProductId, selectedBlank]);

  const handleSaveProduct = async () => {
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
      if (!res.ok) throw new Error('Save failed');
      toast.success('Product created! Mockup is generating.');
      router.push('/my-products');
    } catch (e) { toast.error(e.message); setSaving(false); }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {step === 'catalog' && (
        <div className="p-8 grid grid-cols-2 md:grid-cols-5 gap-6 overflow-auto">
          {catalogProducts.map(p => (
            <BlankProductCard key={p.catalogProductId} product={p} onSelect={(product) => { 
              setSelectedBlank(product); setExternalProductId(uuidv4()); setStep('design'); 
            }} />
          ))}
        </div>
      )}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-2 border-b flex justify-between bg-card items-center">
             <Button variant="ghost" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
             <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="mr-2 h-4 w-4" />Save Design</Button>
          </div>
          <div className="flex-1 p-4 relative bg-muted/10">
             {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}
             {edmError && <div className="absolute inset-0 flex items-center justify-center bg-background z-50"><div className="text-center p-6 border rounded-lg bg-destructive/5"><AlertCircle className="h-10 w-10 text-destructive mx-auto mb-2" /><p className="text-destructive font-medium mb-4">{edmError}</p><Button onClick={() => initializeEDM(externalProductId, selectedBlank.catalogProductId)}>Retry</Button></div></div>}
             <div id="printful-designer-container" className="w-full h-full bg-white rounded shadow-xl" />
          </div>
        </div>
      )}
      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold">Details</h1>
          <Input placeholder="Title" value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} />
          <Input placeholder="Price" type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
          <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : 'Create'}</Button>
        </div>
      )}
    </div>
  );
}