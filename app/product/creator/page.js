'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, ArrowLeft, Save, AlertCircle, 
  Library, Info, Search, LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';

// 1. CATEGORY MAPPING (String-based keywords for flexible matching)
const CATEGORY_ID_MAP = {
  "Men's Clothing": ["t-shirt", "shirt", "hoodie", "sweatshirt", "pants", "shorts"], 
  "Women's Clothing": ["t-shirt", "dress", "skirt", "swimwear", "leggings", "shirt"],
  "Kids' & Youth Clothing": ["kids", "youth", "baby", "toddler"],
  "Hats": ["hat", "cap", "beanie", "visor", "snapback"],
  "Wall Art": ["poster", "canvas", "print", "flag", "art"],
  "Home Decor": ["pillow", "blanket", "towel", "home", "decor"],
  "Drinkware": ["mug", "bottle", "tumbler", "cup", "drink"],
  "Stationery": ["notebook", "sticker", "card", "paper"],
  "Kitchen": ["apron", "coaster", "kitchen"],
  "Bags": ["bag", "backpack", "tote", "pouch"],
  "Tech Accessories": ["phone", "case", "mouse", "tech"],
  "Footwear": ["shoe", "flop", "slipper", "boot"],
  "Small Accessories": ["patch", "pin", "accessory", "keychain"]
};

const TOP_LEVEL_GROUPS = {
  "Apparel": ["Men's Clothing", "Women's Clothing", "Kids' & Youth Clothing", "Hats"],
  "Home & Living": ["Wall Art", "Home Decor", "Drinkware", "Stationery", "Kitchen"],
  "Accessories": ["Bags", "Tech Accessories", "Footwear", "Small Accessories"]
};

function ProductCreatorInner() {
  const router = useRouter();
  const { accountAddress, isConnected } = useWallet();
  const pfDesignMakerRef = useRef(null);

  // --- STATE ---
  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState("Men's Clothing");
  
  // Modal / Specs State
  const [inspectingProduct, setInspectingProduct] = useState(null);
  const [selectedBlank, setSelectedBlank] = useState(null);
  
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]); 
  const [productForm, setProductForm] = useState({ title: '', price: '' });
  const [saving, setSaving] = useState(false);

  // --- 1. FETCH CATALOG ---
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await fetch('/api/printful/products-with-pricing');
        const data = await res.json();
        
        // Data Inspector for Debugging
        console.log("--- PRINTFUL DATA INSPECTOR ---");
        console.log("Total Received:", data.products?.length || 0);
        
        if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
        setCatalogProducts(data.products || []);
      } catch (e) { 
        toast.error(e.message); 
      } finally { 
        setLoadingCatalog(false); 
      }
    };
    fetchCatalog();
  }, []);

  // --- 2. FILTER LOGIC (Exclusive Demographic + Keyword Matching) ---
  const filteredProducts = catalogProducts.filter(p => {
    const searchLower = searchQuery.toLowerCase();
    if (searchQuery) return p.name.toLowerCase().includes(searchLower);

    const tags = (p.allCategories || []).map(t => t.toLowerCase());
    const main = (p.mainCategory || "").toLowerCase();
    
    // Demographic Dealbreakers
    const isKids = tags.some(t => t.includes("kids") || t.includes("youth") || t.includes("baby") || t.includes("toddler"));
    const isMens = tags.some(t => t.includes("men") && !t.includes("women"));
    const isWomens = tags.some(t => t.includes("women"));

    if (selectedCategory === "Men's Clothing") {
      const isApparel = main.includes("shirt") || tags.some(t => t.includes("clothing") || t.includes("shirts"));
      return isApparel && !isKids && (isMens || !isWomens); 
    }

    if (selectedCategory === "Women's Clothing") {
      const isApparel = main.includes("shirt") || tags.some(t => t.includes("clothing") || t.includes("shirts"));
      return isApparel && !isKids && (isWomens || !isMens);
    }

    if (selectedCategory === "Kids' & Youth Clothing") {
      return isKids;
    }

    // Keyword Match for Non-Apparel
    const targetKeywords = (CATEGORY_ID_MAP[selectedCategory] || []).map(k => k.toLowerCase());
    return targetKeywords.some(kw => main.includes(kw) || tags.some(t => t.includes(kw)));
  });

  // --- 3. EDM INITIALIZATION ---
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
        else if (Date.now() - startTime > 7000) reject(new Error('Mount timeout'));
        else setTimeout(() => poll(resolve, reject), 200);
      };

      const { sdk } = await new Promise(poll);
      pfDesignMakerRef.current = new sdk({
        elemId: 'printful-designer-container',
        nonce: String(nonceJson.nonce),
        externalProductId: extId, 
        initProduct: { productId: catId },
        onTemplateSaved: (payload) => {
          setSavedDesign({ template_id: payload.templateId, variant_ids: payload.variantIds, placements: payload.placements });
          setStep('metadata');
        },
        onReady: () => { setEdmReady(true); setEdmLoading(false); },
        onError: (err) => { setEdmError(err?.message); setEdmLoading(false); }
      });
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  }, [accountAddress]);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const t = setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 150);
      return () => clearTimeout(t);
    }
  }, [step, externalProductId, selectedBlank, initializeEDM]);
  
useEffect(() => {
  const fetchFullSpecs = async () => {
    // Only fetch if we have an item selected but NO variants yet
    if (!inspectingProduct || inspectingProduct.variants || inspectingProduct.sync_variants) return;

    try {
      // Use catalogProductId as the primary lookup ID for Printful
      const id = inspectingProduct.catalogProductId || inspectingProduct.id;
      const res = await fetch(`/api/product/${id}`);
      const data = await res.json();
      
      if (data.success && data.product) {
        // IMPORTANT: Ensure we aren't nesting the object twice
        setInspectingProduct(data.product); 
      } else {
        console.error("API returned success:false or empty product data");
      }
    } catch (e) {
      console.error("Failed to fetch full specs:", e);
    }
  };
  fetchFullSpecs();
}, [inspectingProduct]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => { setStep('catalog'); pfDesignMakerRef.current = null; }}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Exit
          </Button>
          <h1 className="text-sm font-semibold">{step === 'catalog' ? 'Metawork Catalog' : selectedBlank?.name}</h1>
        </div>
        {step === 'design' && edmReady && (
          <Button size="sm" onClick={() => pfDesignMakerRef.current?.sendMessage({ event: 'saveDesign' })}>
            <Save className="mr-2 h-4 w-4" /> Save Design
          </Button>
        )}
      </header>

      <div className="flex-1 flex overflow-hidden">
        {step === 'catalog' && (
          <>
            <aside className="w-64 border-r bg-card hidden md:flex flex-col">
              <div className="p-4 border-b font-bold flex items-center gap-2">
                <LayoutGrid className="h-4 w-4" /> Categories
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-6">
                {Object.entries(TOP_LEVEL_GROUPS).map(([group, subCats]) => (
                  <div key={group} className="space-y-1">
                    <h3 className="px-3 text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-2">{group}</h3>
                    {subCats.map(sub => (
                      <button
                        key={sub}
                        onClick={() => setSelectedCategory(sub)}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-all ${
                          selectedCategory === sub ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-muted text-muted-foreground'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </aside>

            <main className="flex-1 overflow-y-auto flex flex-col">
              <div className="sticky top-0 bg-background/95 backdrop-blur z-20 border-b p-4">
                <div className="max-w-xl relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search all products..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-8">
                {loadingCatalog ? (
                  <div className="flex justify-center p-20"><Loader2 className="animate-spin h-10 w-10" /></div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      {searchQuery ? 'Search Results' : selectedCategory}
                      <Badge variant="secondary">{filteredProducts.length}</Badge>
                    </h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                      {filteredProducts.map(p => (
                        <BlankProductCard 
                          key={p.catalogProductId} 
                          product={p} 
                          onInspect={() => setInspectingProduct(p)}
                          onSelect={(prod) => { 
                            setSelectedBlank(prod); 
                            setExternalProductId(uuidv4()); 
                            setStep('design'); 
                          }} 
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </main>
          </>
        )}

        {step === 'design' && (
          <>
            <aside className="w-72 border-r bg-card hidden xl:flex flex-col">
              <div className="p-4 border-b font-medium flex items-center gap-2"><Library className="h-4 w-4" /> IP Assets</div>
              <IPLibraryPanel onSelectIP={(ip) => {
                const url = ip.imageUrl || ip.thumbnailUrl;
                const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
                pfDesignMakerRef.current.sendMessage({ event: 'setUrlImageLayer', imageUrl: fullUrl });
                setSelectedIPs(prev => [...prev, ip]);
              }} selectedIPs={selectedIPs} isConnected={isConnected} />
            </aside>

            <main className="flex-1 relative bg-muted/20">
              {edmLoading && <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 z-40"><Loader2 className="h-10 w-10 animate-spin text-primary" /><p className="text-sm font-medium mt-2">Loading Workspace...</p></div>}
              <div id="printful-designer-container" className="w-full h-full bg-white" />
            </main>

            <aside className="w-80 border-l bg-card hidden lg:flex flex-col">
              <div className="p-4 border-b font-medium flex items-center gap-2"><Info className="h-4 w-4" /> Properties</div>
              <DesignPropertiesPanel selectedIPs={selectedIPs} onRemoveIP={(id) => setSelectedIPs(prev => prev.filter(i => i.id !== id))} product={selectedBlank} />
            </aside>
          </>
        )}
      </div>

      {/* FULL SPECS MODAL */}
      {inspectingProduct && (
<Sheet open={!!inspectingProduct} onOpenChange={(open) => { if(!open) setInspectingProduct(null); }}>
  <SheetContent 
    side="right" 
    className="w-[400px] sm:w-[540px] overflow-y-auto z-[9999] bg-slate-950 text-slate-50 border-slate-800 shadow-2xl"
  >
    <SheetTitle className="text-xl font-bold mb-4 border-b border-slate-800 pb-2 text-white">
      {inspectingProduct?.name || "Product Specifications"}
    </SheetTitle>
    <div className="sr-only">Detailed specifications and pricing for {inspectingProduct?.name}</div>
    
    {inspectingProduct && (
      <div className="space-y-6">
        <div className="relative aspect-square w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
           <img 
            src={inspectingProduct.thumbnailUrl} 
            alt={inspectingProduct.name} 
            className="object-contain w-full h-full" 
          />
        </div>
        
        {/* SIZES & PRICING TABLE */}
        <div className="space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">Available Sizes & Pricing</h3>
          <div className="border border-slate-800 rounded-md overflow-hidden bg-slate-900/50">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/50">
                <tr>
                  <th className="text-left p-3 font-semibold text-slate-300">Size</th>
                  <th className="text-right p-3 font-semibold text-slate-300">Your Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
  {/* If we have variants, map them. If we are waiting for the useEffect, show a loader. */}
  {(inspectingProduct.variants || inspectingProduct.sync_variants) ? (
    (inspectingProduct.variants || inspectingProduct.sync_variants).map((v) => (
      <tr key={v.id || v.external_id} className="hover:bg-slate-800/30 transition-colors">
        <td className="p-3 font-medium text-slate-200">{v.size || v.name}</td>
        <td className="p-3 text-right text-emerald-400 font-mono font-bold">
          ${v.price || v.retail_price}
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="2" className="p-8 text-center text-slate-500 italic">
        <Loader2 className="animate-spin h-4 w-4 inline mr-2" />
        Fetching live pricing...
      </td>
    </tr>
  )}
</tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">Description</h3>
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/30 p-4 rounded-md border border-slate-800">
            {inspectingProduct.description}
          </div>
        </div>

        <Button 
          size="lg"
          className="w-full font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
          onClick={() => {
            setSelectedBlank(inspectingProduct);
            setExternalProductId(uuidv4());
            setStep('design');
            setInspectingProduct(null);
          }}
        >
          Use this Blank
        </Button>
      </div>
    )}
  </SheetContent>
</Sheet>
      )}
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