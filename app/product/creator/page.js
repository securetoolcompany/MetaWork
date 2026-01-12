'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, ArrowLeft, Save, Paintbrush,
  Library, Info, Search, LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import IPLibraryPanel from '@/components/product-creator/IPLibraryPanel';
import DesignPropertiesPanel from '@/components/product-creator/DesignPropertiesPanel';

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

  const [step, setStep] = useState('catalog'); 
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState("Men's Clothing");
  
  const [selectedColor, setSelectedColor] = useState(null);
  const [inspectingProduct, setInspectingProduct] = useState(null);
  const [selectedBlank, setSelectedBlank] = useState(null);
  
  const [externalProductId, setExternalProductId] = useState(null);
  const [edmLoading, setEdmLoading] = useState(false);
  const [edmReady, setEdmReady] = useState(false);
  const [edmError, setEdmError] = useState(null);
  
  const [savedDesign, setSavedDesign] = useState(null);
  const [selectedIPs, setSelectedIPs] = useState([]); 
  const [saving, setSaving] = useState(false);

// --- 1. FETCH CATALOG FROM DATABASE ---
useEffect(() => {
  const fetchCatalog = async () => {
    try {
      const res = await fetch('/api/blank-products'); 
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
      
      const mappedProducts = (data.products || []).map(p => {
        const variants = p.variants || [];

        // 1. DERIVE COLORS: Extract unique color names from variants
        const derivedColors = [...new Set(
          variants.map(v => v.color).filter(Boolean)
        )];

        // 2. DERIVE SIZES: Extract unique size names from variants
        const derivedSizes = [...new Set(
          variants.map(v => v.size).filter(Boolean)
        )];

        // 3. FALLBACK TECHNIQUE: Use specific field or first technique name
        const preferredTechnique = 
          p.preferredTechnique || 
          p.printTechniques?.[0]?.display_name || 
          'Standard';

        return {
          ...p,
          name: p.catalogProductName,
          thumbnailUrl: p.printfulThumbnail || p.printfulImage,
          allCategories: p.printfulCategories || [],
          variants,
          // Use DB values if they exist, otherwise use our derived arrays
          availableColors: p.availableColors?.length ? p.availableColors : derivedColors,
          availableSizes: p.availableSizes?.length ? p.availableSizes : derivedSizes,
          producedIn: p.producedIn || 'International',
          shipsTo: p.shipsTo || 'Global',
          preferredTechnique,
        };
      });

      console.log('Mapped Product (fixed):', mappedProducts[0]);
      setCatalogProducts(mappedProducts);
    } catch (e) { 
      toast.error(e.message); 
    } finally { 
      setLoadingCatalog(false); 
    }
  };
  fetchCatalog();
}, []);

  useEffect(() => {
  if (inspectingProduct && !selectedColor) {
    if (inspectingProduct.availableColors?.length > 0) {
      setSelectedColor(inspectingProduct.availableColors[0]);
    }
  }
}, [inspectingProduct, selectedColor]);

  // --- 2. RESUME DRAFT FLOW ---
  useEffect(() => {
    const resumeDraft = async () => {
      const savedDraftId = localStorage.getItem('metawork_current_draft_id');
      
      if (savedDraftId && step === 'catalog') {
        try {
          const res = await fetch(`/api/metawork/drafts?id=${savedDraftId}`);
          const data = await res.json();
          
          if (data.success && data.draft) {
            setExternalProductId(data.draft.externalProductId);
            
            // Standardize restored product fields
            const restoredBlank = {
              ...data.draft.blankData,
              name: data.draft.blankData.catalogProductName,
              thumbnailUrl: data.draft.blankData.printfulThumbnail || data.draft.blankData.printfulImage
            };
            
            setSelectedBlank(restoredBlank);
            setSelectedIPs(data.draft.selectedIPs || []);
            if (data.draft.edmDesignData) setSavedDesign(data.draft.edmDesignData);
            
            setStep('design');
            toast.success("Resumed your previous design draft");
          }
        } catch (e) {
          console.error("Draft resume failed", e);
        }
      }
    };
    resumeDraft();
  }, []);

  // --- 3. AUTO-SAVE DRAFT ---
  const saveDraft = useCallback(async (currentDesign = null) => {
    if (!externalProductId || !selectedBlank) return;

    try {
      await fetch('/api/metawork/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalProductId,
          catalogProductId: selectedBlank.catalogProductId,
          productName: selectedBlank.name,
          blankData: selectedBlank,
          selectedIPs: selectedIPs,
          edmDesignData: currentDesign || savedDesign,
        }),
      });
      localStorage.setItem('metawork_current_draft_id', externalProductId);
    } catch (e) {
      console.error("Auto-save failed", e);
    }
  }, [externalProductId, selectedBlank, selectedIPs, savedDesign]);

  // --- 4. FILTER LOGIC ---
  const filteredProducts = catalogProducts.filter(p => {
    const searchLower = searchQuery.toLowerCase();
    if (searchQuery) return p.name.toLowerCase().includes(searchLower);

    const tags = (p.allCategories || []).map(t => t.toLowerCase());
    const main = (p.mainCategory || "").toLowerCase();
    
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
    if (selectedCategory === "Kids' & Youth Clothing") return isKids;

    const targetKeywords = (CATEGORY_ID_MAP[selectedCategory] || []).map(k => k.toLowerCase());
    return targetKeywords.some(kw => main.includes(kw) || tags.some(t => t.includes(kw)));
  });

  // --- 5. EDM INITIALIZATION ---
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
          const design = { template_id: payload.templateId, variant_ids: payload.variantIds, placements: payload.placements };
          setSavedDesign(design);
          saveDraft(design);
          setStep('metadata');
        },
        onReady: () => { setEdmReady(true); setEdmLoading(false); },
        onError: (err) => { setEdmError(err?.message); setEdmLoading(false); }
      });
    } catch (e) { setEdmError(e.message); setEdmLoading(false); }
  }, [accountAddress, saveDraft]);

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
                            const newId = uuidv4();
                            setSelectedBlank(prod); 
                            setExternalProductId(newId); 
                            localStorage.setItem('metawork_current_draft_id', newId);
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

{inspectingProduct && (
  <Sheet open={!!inspectingProduct} onOpenChange={(open) => { 
    if(!open) {
      setInspectingProduct(null);
      setSelectedColor(null); // Reset color on close
    } 
  }}>
    <SheetContent 
      side="right" 
      className="w-[400px] sm:w-[540px] overflow-y-auto z-[9999] bg-slate-950 text-slate-50 border-slate-800 shadow-2xl"
    >
      <SheetTitle className="text-xl font-bold mb-2 border-b border-slate-800 pb-2 text-white">
        {inspectingProduct.name}
      </SheetTitle>

      {/* 1. TECHNIQUE & SHIPPING BADGES - Fixed to show correctly */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
          <Paintbrush className="w-3 h-3 mr-1" /> {inspectingProduct.preferredTechnique || 'Standard'}
        </Badge>
        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          Ships to: {inspectingProduct.shipsTo || 'Global'}
        </Badge>
        <Badge variant="outline" className="bg-slate-800 text-slate-400 border-slate-700">
          Produced in: {inspectingProduct.producedIn || 'International'}
        </Badge>
      </div>

      <div className="space-y-8">
        <div className="relative aspect-square w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
          <img 
            src={inspectingProduct.thumbnailUrl} 
            alt={inspectingProduct.name} 
            className="object-contain w-full h-full" 
          />
        </div>

{/* 2. COLOR CIRCLES - Robust Hex Matching */}
<div className="space-y-3">
  <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400 mb-3">
    Available Colors: <span className="text-indigo-400 ml-2">
      {selectedColor || inspectingProduct.availableColors?.[0]}
    </span>
  </h3>
  <div className="flex flex-wrap gap-3">
  {inspectingProduct.availableColors?.map((colorName) => {
    // Look for the color match in variants to get the colorCode
    const variant = inspectingProduct.variants?.find(v => 
      v.color?.toLowerCase() === colorName.toLowerCase()
    );

    // ADD THIS LOG
  console.log('Circle debug:', { 
    colorName, 
    foundVariantColor: variant?.color, 
    foundVariantCode: variant?.colorCode 
  });
    
    // Check for colorName match OR default to the first color in the list
    const isActive = (selectedColor || inspectingProduct.availableColors[0]) === colorName;

    return (
      <button 
        key={colorName} 
        onClick={() => setSelectedColor(colorName)}
        className={`group relative flex flex-col items-center transition-all ${isActive ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
      >
        <div 
          className={`w-10 h-10 rounded-full border-2 shadow-inner transition-all ${isActive ? 'border-indigo-500' : 'border-white/10'}`}
          style={{ 
            // VITAL: Match the log's property name 'colorCode'
            backgroundColor: variant?.colorCode || '#333' 
          }}
        />
        {isActive && <div className="absolute -bottom-2 w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
        
        <span className="absolute -top-8 bg-slate-800 text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
          {colorName}
        </span>
      </button>
    );
  })}
</div>
</div>

        {/* 3. SIZES & PRICING TABLE - Filtered by Color to remove dupes */}
        <div className="space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">
            {selectedColor ? `Pricing for ${selectedColor}` : 'Sizes & Pricing'}
          </h3>
          <div className="border border-slate-800 rounded-md overflow-hidden bg-slate-900/50">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-800/50">
                <tr>
                  <th className="p-3 font-semibold text-slate-300">Size</th>
                  <th className="p-3 text-right font-semibold text-slate-300">Cost</th>
                </tr>
              </thead>
<tbody className="divide-y divide-slate-800">
  {(inspectingProduct.variants || [])
    .filter(v => {
      // Must match circles: specific selection OR the first color in the list
      const displayColor = selectedColor || inspectingProduct.availableColors?.[0];
      return v.color?.trim().toLowerCase() === displayColor?.trim().toLowerCase();
    })
    .map((v) => (
      <tr key={v.variantId} className="hover:bg-slate-800/30">
        <td className="p-3 text-slate-200 font-medium">{v.size}</td>
        <td className="p-3 text-right text-emerald-400 font-mono font-bold">
          ${v.price.toFixed(2)}
        </td>
      </tr>
    ))}
</tbody>
            </table>
          </div>
        </div>

        {/* 4. DESCRIPTION - Preserving your preferred formatting */}
        <div className="space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">Description</h3>
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/30 p-4 rounded-md border border-slate-800">
            {inspectingProduct.description}
          </div>
        </div>

        <Button 
          size="lg"
          className="w-full font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg" 
          onClick={() => {
            setSelectedBlank(inspectingProduct);
            setExternalProductId(uuidv4());
            setStep('design');
            setInspectingProduct(null);
          }}
        >
          Design This Product
        </Button>
      </div>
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