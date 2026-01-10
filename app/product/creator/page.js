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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Search, Palette, Save, ArrowLeft, Wallet, CheckCircle, AlertCircle, Tag, Layers, DollarSign, Info, Image as ImageIcon, FileDown, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export default function ProductCreatorPage() {
  return ( <Suspense fallback={null}> <ProductCreatorInner /> </Suspense> );
}

function ProductCreatorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { accountAddress, isConnected, connect } = useWallet();
  const pfDesignMakerRef = useRef(null);

  const [step, setStep] = useState('catalog');
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBlank, setSelectedBlank] = useState(null);
  const [viewingBlank, setViewingBlank] = useState(null);
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]);
  const [productForm, setProductForm] = useState({ title: '', description: '', price: '', categories: [], tags: [] });
  const [saving, setSaving] = useState(false);

  // Load Catalog
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoadingCatalog(true);
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        setCatalogProducts(data.products || []);
        setCategories(data.categories || []);
      } catch (e) { setCatalogError(e.message); } finally { setLoadingCatalog(false); }
    };
    fetchCatalog();
  }, []);

  // Initialize EDM
  const initializeEDM = async (extProductId, catalogProductId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      setEdmReady(false);

      const res = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extProductId, externalCustomerId: accountAddress }),
      });
      const { nonce, origin } = await res.json();

      // Guard: Ensure we are still on the design step and the div is in the DOM
      if (step !== 'design') return;
      const containerElem = document.getElementById('printful-designer-container');
      if (!containerElem) {
        console.error("DOM Error: printful-designer-container not found");
        return;
      }

      if (!pfDesignMakerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          nonce: nonce,
          container: containerElem, // Verify DOM mounting point
          origin: origin || window.location.origin,
          debug: process.env.NODE_ENV !== 'production',
          initProduct: { productId: catalogProductId },
          onTemplateSaved: (payload) => {
            setSavedDesign({ template_id: payload.templateId, variant_ids: payload.variantIds, placements: payload.placements });
            setStep('metadata');
          },
          onReady: () => { setEdmReady(true); setEdmLoading(false); },
        });
      }
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  };

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 100);
    }
  }, [step, externalProductId, selectedBlank]);

  const handleSaveProduct = async () => {
    if (!isConnected) return toast.error("Please connect wallet");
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
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Product saved! Mockups are generating in background.');
      router.push('/my-products');
    } catch (e) { toast.error(e.message); setSaving(false); }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {step === 'catalog' && (
        <div className="p-8 grid grid-cols-2 md:grid-cols-5 gap-6 overflow-auto">
          {catalogProducts.map(p => (
            <BlankProductCard key={p.catalogProductId} product={p} onSelect={(product) => { 
              setSelectedBlank(product); 
              setExternalProductId(uuidv4()); 
              setStep('design'); 
            }} />
          ))}
        </div>
      )}

      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-2 border-b flex justify-between bg-card items-center">
             <Button variant="ghost" size="sm" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
             <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="mr-2 h-4 w-4" />Save Design</Button>
          </div>
          <div className="flex-1 flex overflow-hidden">
             <div className="w-64 border-r hidden lg:block bg-muted/20"><IPLibraryPanel onSelectIP={() => {}} selectedIPs={selectedIPs} isConnected={isConnected} /></div>
             <div className="flex-1 p-4 bg-muted/10 relative">
               {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}
               {/* THE CRITICAL DIV - ID MUST MATCH JS */}
               <div id="printful-designer-container" className="w-full h-full bg-white rounded-lg shadow-xl" />
             </div>
          </div>
        </div>
      )}

      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold">Product Details</h1>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Title</Label><Input value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} /></div>
            <div className="space-y-2"><Label>Price ($)</Label><Input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} /></div>
            <Button className="w-full" size="lg" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : 'Create Product'}</Button>
          </div>
        </div>
      )}
    </div>
  );
}