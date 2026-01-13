'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useWallet } from '@/lib/WalletContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, ArrowLeft, Search, LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

import { BlankProductCard } from '@/components/product-creator/BlankProductCard';
import { sortSizes, cn } from "@/lib/utils";

const CATEGORY_ID_MAP = {
  "Men's Clothing": ["t-shirt", "shirt", "hoodie", "sweatshirt", "pants", "shorts", "men", "apparel"],
  "Women's Clothing": ["t-shirt", "dress", "skirt", "swimwear", "leggings", "shirt", "women", "apparel"],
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
  const { accountAddress } = useWallet();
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

// --- 1. FETCH CATALOG FROM DATABASE ---
useEffect(() => {
  const fetchCatalog = async () => {
    try {
      const res = await fetch('/api/blank-products'); 
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load catalog');
      
      const rawItems = data.products || [];

      // --- LOG 1: RAW DATA CHECK ---
      if (rawItems.length > 0 && rawItems[0].variants?.length > 0) {
        console.log("1. RAW VARIANT FROM API:", rawItems[0].variants[0]);
        // Check if the key is actually 'colorCode' or something else like 'color_code'
        console.log("1a. KEYS PRESENT IN RAW VARIANT:", Object.keys(rawItems[0].variants[0]));
      }

      const mappedProducts = rawItems.map((p) => {
  // 1. Process variants first to ensure they all have colorCode and colorKey
  const processedVariants = (p.variants || []).map(v => ({
    ...v,
    // Explicitly grab the code from the DB 
    colorCode: v.colorCode || v.color_code || v.color_code2 || null,
    colorKey: v.color?.trim().toLowerCase() || ''
  }));

  // 2. Derive the color list from the PROCESSED variants
  // This ensures that every color in this list definitely has a matching variant with a code
  const colorList = p.availableColors?.length > 0 
    ? p.availableColors 
    : [...new Set(processedVariants.map(v => v.color))].filter(Boolean);

  const sizeList = p.availableSizes?.length > 0 
    ? p.availableSizes 
    : [...new Set(processedVariants.map(v => v.size))];

  return {
    ...p,
    name: p.catalogProductName || p.name || "Unknown Product",
    thumbnailUrl: p.printfulImage || p.printfulThumbnail || p.thumbnailUrl || (processedVariants[0]?.files?.[0]?.preview_url),
    description: p.description || "No description available.",
    availableColors: colorList,
    availableSizes: sizeList,
    variants: processedVariants, // Use the processed ones here
    preferredTechnique: p.preferredTechnique || p.printTechniques?.[0]?.display_name || 'Standard',
  };
});

// --- LOG 2: MAPPED DATA CHECK ---
      if (mappedProducts.length > 0) {
        console.log("2. MAPPED VARIANT IN STATE:", mappedProducts[0].variants[0]);
      }

      setCatalogProducts(mappedProducts);
    } catch (e) { 
      console.error("Fetch error:", e);
      toast.error(e.message); 
    } finally { 
      setLoadingCatalog(false); 
    }
  };
  fetchCatalog();
}, []);

  // --- 2. FILTER LOGIC ---
  const filteredProducts = catalogProducts.filter(p => {
    const nameLower = (p.name || "").toLowerCase();
    const searchLower = searchQuery.toLowerCase();
    if (searchLower) return nameLower.includes(searchLower);

    const tags = (p.printfulCategories || []).map(t => t.toLowerCase());
    const targetKeywords = (CATEGORY_ID_MAP[selectedCategory] || []).map(k => k.toLowerCase());
    
    return targetKeywords.some(kw => nameLower.includes(kw) || tags.includes(kw));
  });

  useEffect(() => {
    if (inspectingProduct) {
    console.log("Available Colors List:", inspectingProduct.availableColors);
    console.log("Sample Variant:", inspectingProduct.variants[0]);
  }
    if (inspectingProduct && !selectedColor) {
      setSelectedColor(inspectingProduct.availableColors?.[0] || null);
    }
  }, [inspectingProduct]);

  // --- 3. EDM INITIALIZATION ---
  const initializeEDM = useCallback(async (extId, catId) => {
    setEdmLoading(true);
    try {
      const nonceRes = await fetch('/api/printful/edm-nonce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ externalProductId: extId, externalCustomerId: accountAddress }),
      });
      const nonceJson = await nonceRes.json();
      if (!nonceRes.ok) throw new Error('Handshake failed');

      const poll = async (resolve) => {
        const sdk = (window).PFDesignMaker;
        if (sdk) resolve({ sdk });
        else setTimeout(() => poll(resolve), 200);
      };

      const { sdk } = await new Promise(poll);
      pfDesignMakerRef.current = new sdk({
        elemId: 'printful-designer-container',
        nonce: String(nonceJson.nonce),
        externalProductId: extId, 
        initProduct: { productId: catId },
        onReady: () => { setEdmReady(true); setEdmLoading(false); },
      });
    } catch (e) { setEdmLoading(false); }
  }, [accountAddress]);

  useEffect(() => {
    if (step === 'design' && externalProductId && selectedBlank) {
      initializeEDM(externalProductId, selectedBlank.catalogProductId);
    }
  }, [step, externalProductId, selectedBlank, initializeEDM]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setStep('catalog')}><ArrowLeft className="mr-2 h-4 w-4" /> Exit</Button>
          <h1 className="text-sm font-semibold">{step === 'catalog' ? 'Metawork Catalog' : selectedBlank?.name}</h1>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {step === 'catalog' && (
          <>
            <aside className="w-64 border-r bg-card hidden md:flex flex-col">
              <div className="p-4 border-b font-bold flex items-center gap-2"><LayoutGrid className="h-4 w-4" /> Categories</div>
              <div className="flex-1 overflow-y-auto p-3 space-y-6">
                {Object.entries(TOP_LEVEL_GROUPS).map(([group, subCats]) => (
                  <div key={group} className="space-y-1">
                    <h3 className="px-3 text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-2">{group}</h3>
                    {subCats.map(sub => (
                      <button key={sub} onClick={() => setSelectedCategory(sub)} className={`w-full text-left px-3 py-2 text-sm rounded-md transition-all ${selectedCategory === sub ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-muted text-muted-foreground'}`}>{sub}</button>
                    ))}
                  </div>
                ))}
              </div>
            </aside>

            <main className="flex-1 overflow-y-auto flex flex-col">
              <div className="sticky top-0 bg-background/95 backdrop-blur z-20 border-b p-4">
                <div className="max-w-xl relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search all products..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
              </div>
              <div className="p-8">
                {loadingCatalog ? <div className="flex justify-center p-20"><Loader2 className="animate-spin h-10 w-10" /></div> : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {filteredProducts.map(p => (
                      <BlankProductCard 
                        key={p._id} 
                        product={p} 
                        onInspect={(p) => { 
  console.log("🔍 Inspecting Product Raw:", p);
  console.log("🎨 Available Colors:", p.availableColors);
  console.log("📏 Variants Found:", p.variants?.length);
  setInspectingProduct(p); 
  setSelectedColor(null); 
}} 
                        onSelect={(prod) => { setSelectedBlank(prod); setExternalProductId(uuidv4()); setStep('design'); }} 
                      />
                    ))}
                  </div>
                )}
              </div>
            </main>
          </>
        )}

        {step === 'design' && (
          <main className="flex-1 relative bg-white">
            <div id="printful-designer-container" className="w-full h-full" />
            {edmLoading && <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80"><Loader2 className="animate-spin" /></div>}
          </main>
        )}
      </div>

      {inspectingProduct && (
        <Sheet open={!!inspectingProduct} onOpenChange={(open) => { if(!open) setInspectingProduct(null); }}>
          <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto bg-slate-950 text-white border-slate-800 shadow-2xl">
            <SheetTitle className="text-xl font-bold mb-2 border-b border-slate-800 pb-2 text-white">
              {inspectingProduct.name}
            </SheetTitle>

            <div className="flex flex-wrap gap-2 mb-6">
              <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400">{inspectingProduct.preferredTechnique}</Badge>
              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400">Ships to: {inspectingProduct.shipsTo || 'Global'}</Badge>
            <Badge variant="outline" className="bg-amber-500/10 text-amber-400 flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
  <span className="font-semibold mr-1">Origin:</span>
  <div className="flex flex-wrap items-center gap-x-2">
    {inspectingProduct.producedIn.split(/and|,|&/g).map((name, index) => {
      const cleanName = name.trim();
      const flagCode = inspectingProduct.originFlags?.[index];

      return (
        <div key={index} className="flex items-center gap-1.5">
          <span>{cleanName}</span>
          {flagCode && (
            <img 
              src={`https://flagcdn.com/w20/${flagCode.toLowerCase()}.png`}
              alt={flagCode}
              className="w-4 h-auto rounded-sm border border-white/10"
            />
          )}
          {/* Add a comma if it's not the last item */}
          {index < inspectingProduct.producedIn.split(/and|,|&/g).length - 1 && (
            <span className="text-amber-400/50 -ml-1">,</span>
          )}
        </div>
      );
    })}
  </div>
</Badge>
            </div>

            <div className="space-y-8 mt-4">
              <div className="relative aspect-square w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                {/* Fixed Image Rendering using correct mapping */}
                <img src={inspectingProduct.thumbnailUrl} alt={inspectingProduct.name} className="object-contain w-full h-full" />
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400 mb-3">
                  Available Colors: <span className="text-indigo-400 ml-2">{selectedColor || inspectingProduct.availableColors?.[0]}</span>
                </h3>
                <div className="flex flex-wrap gap-3">
{inspectingProduct.availableColors?.map((c) => {
  // 1. Find the variant by matching the color string
  const variant = inspectingProduct.variants?.find(v => 
    (v.colorKey === c.trim().toLowerCase()) || 
    (v.color === c)
  );

  const isActive = (selectedColor || inspectingProduct.availableColors[0]) === c;
  
  // 2. Priority: Hex Code > The color name itself (CSS valid) > Fallback Grey
  const bgColor = variant?.colorCode || c || '#333';

  return (
    <button 
      key={c} 
      onClick={() => setSelectedColor(c)}
      className={`w-10 h-10 rounded-full border-2 transition-all ${
        isActive ? 'border-indigo-500 scale-110' : 'border-white/10 opacity-70'
      }`}
      style={{ backgroundColor: bgColor }}
      title={c} // Shows the color name on hover
    />
  );
})}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase text-slate-400">Pricing & Sizes</h3>
                <div className="border border-slate-800 rounded-md overflow-hidden bg-slate-900/50">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-800/50 text-slate-300">
                      <tr><th className="p-3">Size</th><th className="p-3 text-right">Cost</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
  {(() => {
    const normalizedSelected = (selectedColor || inspectingProduct.availableColors?.[0] || '').trim().toLowerCase();
    
    // 1. Filter variants by color
    const colorVariants = inspectingProduct.variants?.filter(v => 
      v.color.toLowerCase() === normalizedSelected
    ) || [];

    // 2. Sort the filtered variants by size using your helper
    const sortedVariants = colorVariants.sort((a, b) => {
      const sizes = sortSizes([a.size, b.size]);
      return sizes[0] === a.size ? -1 : 1;
    });

    return sortedVariants.map((v) => (
      <tr key={v.variantId}>
        <td className="p-3 text-slate-200">{v.size}</td>
        <td className="p-3 text-right text-emerald-400 font-bold">
          ${v.price?.toFixed(2)}
        </td>
      </tr>
    ));
  })()}
</tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400">Description</h3>
                {/* Whitespace-pre-line preserves bullet points from MongoDB string */}
                <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/30 p-4 rounded-md border border-slate-800">
                  {inspectingProduct.description || "No description available."}
                </div>
              </div>

              <Button size="lg" className="w-full font-bold bg-indigo-600 hover:bg-indigo-500" onClick={() => { setSelectedBlank(inspectingProduct); setExternalProductId(uuidv4()); setStep('design'); setInspectingProduct(null); }}>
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