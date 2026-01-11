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

// 1. CATEGORY MAPPING
const CATEGORY_ID_MAP = {
  "Men's Clothing": ["T-Shirt", "All shirts", "Hoodies", "Sweatshirts", "Pants", "Shorts"], 
  "Women's Clothing": ["T-Shirt", "Dresses", "Skirts", "Swimwear", "Leggings"],
  "Kids' & Youth Clothing": ["Kids clothing", "Baby clothing"],
  "Hats": ["Hats", "Beanies", "Caps"],
  "Wall Art": ["Posters", "Canvas", "Flags"],
  "Home Decor": ["Pillows", "Blankets", "Towels"],
  "Drinkware": ["Mugs", "Water bottles", "Tumblers"],
  "Stationery": ["Notebooks", "Stickers", "Cards"],
  "Kitchen": ["Aprons", "Coasters"],
  "Bags": ["Tote bags", "Backpacks", "Drawstring bags"],
  "Tech Accessories": ["Phone cases", "Mouse pads"],
  "Footwear": ["Shoes", "Flip-flops"],
  "Small Accessories": ["Patches", "Pins"]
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
    
    // --- DATA INSPECTOR START ---
    console.log("--- PRINTFUL DATA INSPECTOR ---");
    console.log("Total Products Received:", data.products?.length || 0);
    
    if (data.products && data.products.length > 0) {
      console.log("First Product Sample:", data.products[0]);
      
      // Summarize all unique Category IDs found in your data
      const foundIds = [...new Set(data.products.map(p => 
        p.main_category_id || p.category_id || (p.category && p.category.id)
      ))].sort((a, b) => a - b);
      
      console.log("Unique Category IDs in your data:", foundIds);
      console.log("-------------------------------");
    } else {
      console.warn("WARNING: No products were returned by the API.");
    }
    // --- DATA INSPECTOR END ---

    if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
    setCatalogProducts(data.products || []);
  } catch (e) { 
    toast.error(e.message); 
    console.error("Catalog Fetch Error:", e);
  } finally { 
    setLoadingCatalog(false); 
  }
};
    fetchCatalog();
  }, []);

  // --- 2. FILTER LOGIC ---
const filteredProducts = catalogProducts.filter(p => {
  const searchLower = searchQuery.toLowerCase();
  if (searchQuery) return p.name.toLowerCase().includes(searchLower);

  const tags = (p.allCategories || []).map(t => t.toLowerCase());
  const main = (p.mainCategory || "").toLowerCase();
  
  // 1. Define Demographic Checks
  const isKids = tags.some(t => t.includes("kids") || t.includes("youth") || t.includes("baby"));
  const isMens = tags.some(t => t.includes("men") && !t.includes("women"));
  const isWomens = tags.some(t => t.includes("women"));

  // 2. Route by Sidebar Category
  if (selectedCategory === "Men's Clothing") {
    return (isMens || main.includes("shirt") || main.includes("clothing")) && !isKids;
  }

  if (selectedCategory === "Women's Clothing") {
    return (isWomens || main.includes("shirt") || main.includes("clothing")) && !isKids;
  }

  if (selectedCategory === "Kids' & Youth Clothing") {
    return isKids;
  }

  // 3. Smart Matching for Non-Apparel (Hats, Accessories, Home)
  const targetKeywords = (CATEGORY_ID_MAP[selectedCategory] || []).map(k => k.toLowerCase());
  
  // Check if the product's main category or any tags contain our keywords
  return targetKeywords.some(keyword => 
    main.includes(keyword) || tags.some(tag => tag.includes(keyword))
  );
});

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
          setSavedDesign({ template_id: payload.templateId, variant_ids: payload.variantIds, placements: payload.placements });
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
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  }, [accountAddress]);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      const t = setTimeout(() => initializeEDM(externalProductId, selectedBlank.catalogProductId), 150);
      return () => clearTimeout(t);
    }
  }, [step, externalProductId, selectedBlank, initializeEDM]);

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
                    <h3 className="px-3 text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-2">
                      {group}
                    </h3>
                    {subCats.map(sub => (
                      <button
                        key={sub}
                        onClick={() => setSelectedCategory(sub)}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-all ${
                          selectedCategory === sub 
                          ? 'bg-primary text-primary-foreground font-medium shadow-sm' 
                          : 'hover:bg-muted text-muted-foreground'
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