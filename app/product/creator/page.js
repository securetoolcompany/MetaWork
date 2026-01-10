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

const MAX_CATEGORIES = 3;
const AVAILABLE_CATEGORIES = ['Apparel', 'T-Shirts', 'Hoodies', 'Hats', 'Accessories', 'Home & Living', 'Drinkware', 'Wall Art', 'Stickers', 'Phone Cases', 'Bags', 'Posters', 'Art Prints', 'Limited Edition'];

const getCookie = (name) => {
  if (typeof document === 'undefined') return '';
  return document.cookie.split(';').map(c => c.trim()).find(c => c.startsWith(name + '='))?.split('=')[1] || '';
};

const getAuthHeaders = () => {
  const authToken = getCookie('auth_token');
  return { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) };
};

export default function ProductCreatorPage() {
  return ( <Suspense fallback={null}> <ProductCreatorInner /> </Suspense> );
}

function ProductCreatorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editProductId = searchParams.get('productId');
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
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showSaveAsIPDialog, setShowSaveAsIPDialog] = useState(false);
  const [saveAsIPForm, setSaveAsIPForm] = useState({ name: '', description: '', category: 'artwork', licensingFee: '2.50', tags: [] });
  const [savingAsIP, setSavingAsIP] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [loadingEditProduct, setLoadingEditProduct] = useState(false);
  const [baseProductPrice, setBaseProductPrice] = useState(0);
  const [adminMarkup, setAdminMarkup] = useState(0);

  useEffect(() => { fetchCatalog(); }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.PFDesignMaker) {
      const script = document.createElement('script');
      script.src = 'https://files.cdn.printful.com/embed/embed.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const timer = setTimeout(() => {
        if (!pfDesignMakerRef.current) initializeEDM(externalProductId, selectedBlank.catalogProductId);
      }, 100);
      return () => clearTimeout(timer);
    }
    return () => { if (step !== 'design') { pfDesignMakerRef.current = null; setEdmReady(false); } };
  }, [step, externalProductId, selectedBlank]);

  const fetchCatalog = async () => {
    try {
      setLoadingCatalog(true);
      const res = await fetch('/api/printful/products-with-pricing');
      const data = await res.json();
      setCatalogProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (e) { setCatalogError(e.message); } finally { setLoadingCatalog(false); }
  };

  const initializeEDM = async (extProductId, catalogProductId) => {
    try {
      setEdmLoading(true);
      setEdmError(null);
      const res = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ externalProductId: extProductId, externalCustomerId: accountAddress }),
      });
      const { nonce, origin } = await res.json();

      // --- DOM & STEP GUARDS (Fixes appendChild error) ---
      if (step !== 'design') return;
      const containerElem = document.getElementById('printful-designer-container');
      if (!containerElem) return;

      if (!pfDesignMakerRef.current) {
        pfDesignMakerRef.current = new window.PFDesignMaker({
          nonce: nonce,
          container: containerElem,
          origin: origin || window.location.origin,
          debug: process.env.NODE_ENV !== 'production',
          initProduct: { productId: catalogProductId },
          featureConfig: { custom_external_file_library: true, save_template_button: true, enable_all_placements: true },
          onTemplateSaved: (payload) => {
            setSavedDesign({ template_id: payload.templateId, variant_ids: payload.variantIds, placements: payload.placements });
            setStep('metadata');
          },
          onReady: () => { setEdmReady(true); setEdmLoading(false); },
        });
      }
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  };

  const handleSelectIP = (ip) => {
    if (!pfDesignMakerRef.current) return toast.warning('Designer not ready');
    const fullUrl = (ip.imageUrl || ip.thumbnailUrl).startsWith('http') ? (ip.imageUrl || ip.thumbnailUrl) : `${window.location.origin}${ip.imageUrl || ip.thumbnailUrl}`;
    pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
    setSelectedIPs(p => p.some(i => i.id === ip.id) ? p : [...p, ip]);
  };

  const handleSaveProduct = async () => {
    if (!isConnected) return setShowAuthPrompt(true);
    setSaving(true);
    try {
      const payload = {
        externalProductId,
        printfulTemplateId: savedDesign.template_id,
        catalogProductId: selectedBlank.catalogProductId,
        title: productForm.title,
        price: parseFloat(productForm.price),
        edmDesignData: savedDesign,
      };
      const res = await fetch('/api/metawork/products/create-from-edm', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Product Saved! Mockups generating in background.');
      router.push('/my-products');
    } catch (e) { toast.error(e.message); setSaving(false); }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {step === 'catalog' && (
        <div className="p-8 grid grid-cols-2 md:grid-cols-5 gap-6 overflow-auto">
          {catalogProducts.map(p => (
            <BlankProductCard key={p.catalogProductId} product={p} onSelect={(product) => { setSelectedBlank(product); setExternalProductId(uuidv4()); setStep('design'); }} />
          ))}
        </div>
      )}
      {step === 'design' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-2 border-b flex justify-between bg-card">
             <Button variant="ghost" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
             <Button onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}><Save className="mr-2 h-4 w-4" />Save Design</Button>
          </div>
          <div className="flex-1 relative flex">
             <div className="w-64 border-r hidden lg:block"><IPLibraryPanel onSelectIP={handleSelectIP} selectedIPs={selectedIPs} isConnected={isConnected} /></div>
             <div className="flex-1 p-4">
               {edmLoading && <div className="absolute inset-0 flex items-center justify-center bg-background/80"><Loader2 className="animate-spin" /></div>}
               <div id="printful-designer-container" className="w-full h-full bg-white rounded shadow" />
             </div>
          </div>
        </div>
      )}
      {step === 'metadata' && (
        <div className="p-8 max-w-xl mx-auto space-y-4">
          <h1 className="text-2xl font-bold">Finish Product</h1>
          <Input placeholder="Title" value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} />
          <Input placeholder="Price" type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
          <Button className="w-full" onClick={handleSaveProduct} disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : 'Create Product'}</Button>
        </div>
      )}
    </div>
  );
}