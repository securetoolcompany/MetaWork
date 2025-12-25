'use client';

import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { userProducts } from '@/lib/mock-data';
import { X, Twitter, Instagram, Globe, DollarSign, MessageCircle, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const THEME_COLORS = {
  'dark-professional': { bg: '#0f172a', card: '#1e293b', text: '#ffffff', muted: '#64748b' },
  'light-clean': { bg: '#ffffff', card: '#f8fafc', text: '#1e293b', muted: '#64748b' },
  'bold-vibrant': { bg: '#1a1a2e', card: '#16213e', text: '#ffffff', muted: '#9ca3af' },
  'monochrome': { bg: '#000000', card: '#1a1a1a', text: '#ffffff', muted: '#737373' }
};

export default function AislePreview({ settings, zoom = 75, fullscreen, onCloseFullscreen }) {
  const aisleSettings = settings?.aisleSettings || {};
  const theme = THEME_COLORS[aisleSettings.theme] || THEME_COLORS['dark-professional'];
  const accentColor = aisleSettings.accentColor || '#3b82f6';
  
  // Get products for preview
  const allProducts = userProducts.slice(0, 9);
  const collections = settings?.collections || [];

  const PreviewContent = () => {
    // Determine which products to show
    let productsToShow = [];
    let showAsCollections = false;
    
    if (collections.length > 0) {
      showAsCollections = true;
    } else {
      productsToShow = allProducts;
    }

    return (
      <div 
        className="rounded-lg overflow-hidden shadow-2xl border border-border"
        style={{ 
          transform: fullscreen ? 'scale(1)' : `scale(${zoom / 100})`,
          transformOrigin: 'top center',
          width: fullscreen ? '100%' : '400px',
          backgroundColor: theme.bg,
          color: theme.text,
          minHeight: fullscreen ? 'auto' : '600px',
          maxHeight: fullscreen ? 'none' : '700px',
          overflowY: 'auto'
        }}
      >
        {/* Aisle Header - Different Styles */}
        {aisleSettings.headerStyle === 'full-banner' && (
          <div className="relative">
            {settings?.bannerUrl && (
              <>
                <div className="h-32">
                  <img src={settings.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
                </div>
                <div className="px-4 -mt-12 pb-4 relative z-10">
                  <div className="flex items-start gap-3">
                    {settings?.avatarUrl && (
                      <img 
                        src={settings.avatarUrl} 
                        alt="Avatar" 
                        className="w-20 h-20 rounded-full border-4 object-cover"
                        style={{ borderColor: theme.bg }}
                      />
                    )}
                    <div className="flex-1 pt-6">
                      <h2 className="text-lg font-bold" style={{ color: theme.text }}>{settings?.name || 'Your Name'}</h2>
                      <p className="text-xs mt-1" style={{ color: theme.muted }}>
                        {settings?.bio || 'Your bio will appear here'}
                      </p>
                    </div>
                    {/* Tip Button in Header */}
                    {aisleSettings.tipJarEnabled && (aisleSettings.tipPlacement === 'header' || aisleSettings.tipPlacement === 'both') && (
                      <button
                        className="px-3 py-1.5 rounded-full text-xs font-medium text-white flex items-center gap-1 mt-6"
                        style={{ backgroundColor: accentColor }}
                      >
                        <DollarSign className="h-3 w-3" />
                        <span className="hidden sm:inline">{aisleSettings.tipButtonText || 'Tip'}</span>
                      </button>
                    )}
                  </div>
                  {/* Social Links */}
                  {(settings?.socials?.twitter || settings?.socials?.instagram || settings?.socials?.website) && (
                    <div className="flex gap-2 mt-2">
                      {settings?.socials?.twitter && (
                        <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                          <Twitter className="h-3 w-3 text-white" />
                        </div>
                      )}
                      {settings?.socials?.instagram && (
                        <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                          <Instagram className="h-3 w-3 text-white" />
                        </div>
                      )}
                      {settings?.socials?.website && (
                        <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                          <Globe className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {aisleSettings.headerStyle === 'compact' && (
          <div className="p-4" style={{ borderBottom: `1px solid ${theme.card}` }}>
            <div className="flex items-center gap-3">
              {settings?.bannerUrl && (
                <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={settings.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
                </div>
              )}
              {settings?.avatarUrl && (
                <img 
                  src={settings.avatarUrl} 
                  alt="Avatar" 
                  className="w-16 h-16 rounded-full border-2 object-cover flex-shrink-0"
                  style={{ borderColor: theme.card }}
                />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold truncate" style={{ color: theme.text }}>{settings?.name || 'Your Name'}</h2>
                <p className="text-xs mt-0.5 line-clamp-2" style={{ color: theme.muted }}>
                  {settings?.bio || 'Your bio will appear here'}
                </p>
                {/* Social Links */}
                {(settings?.socials?.twitter || settings?.socials?.instagram || settings?.socials?.website) && (
                  <div className="flex gap-1.5 mt-1.5">
                    {settings?.socials?.twitter && (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Twitter className="h-2.5 w-2.5 text-white" />
                      </div>
                    )}
                    {settings?.socials?.instagram && (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Instagram className="h-2.5 w-2.5 text-white" />
                      </div>
                    )}
                    {settings?.socials?.website && (
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Globe className="h-2.5 w-2.5 text-white" />
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Tip Button */}
              {aisleSettings.tipJarEnabled && (aisleSettings.tipPlacement === 'header' || aisleSettings.tipPlacement === 'both') && (
                <button
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-white flex items-center gap-1"
                  style={{ backgroundColor: accentColor }}
                >
                  <DollarSign className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {aisleSettings.headerStyle === 'minimal' && (
          <div className="p-4" style={{ borderBottom: `1px solid ${theme.card}` }}>
            <div className="flex items-center gap-3">
              {settings?.avatarUrl && (
                <img 
                  src={settings.avatarUrl} 
                  alt="Avatar" 
                  className="w-12 h-12 rounded-full border-2 object-cover"
                  style={{ borderColor: theme.card }}
                />
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-bold" style={{ color: theme.text }}>{settings?.name || 'Your Name'}</h2>
                {(settings?.socials?.twitter || settings?.socials?.instagram || settings?.socials?.website) && (
                  <div className="flex gap-1.5 mt-1">
                    {settings?.socials?.twitter && (
                      <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Twitter className="h-2 w-2 text-white" />
                      </div>
                    )}
                    {settings?.socials?.instagram && (
                      <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Instagram className="h-2 w-2 text-white" />
                      </div>
                    )}
                    {settings?.socials?.website && (
                      <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: accentColor }}>
                        <Globe className="h-2 w-2 text-white" />
                      </div>
                    )}
                  </div>
                )}
              </div>
              {aisleSettings.tipJarEnabled && (aisleSettings.tipPlacement === 'header' || aisleSettings.tipPlacement === 'both') && (
                <button
                  className="px-2 py-1 rounded-full text-xs font-medium text-white flex items-center"
                  style={{ backgroundColor: accentColor }}
                >
                  <DollarSign className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Header Ad Placeholder - Below Hero */}
        {aisleSettings.adSettings?.header && (
          <div 
            className="h-16 flex items-center justify-center text-xs font-medium border-b"
            style={{ backgroundColor: theme.card, color: theme.muted, borderColor: accentColor + '40' }}
          >
            <div className="text-center">
              <div>📢 Advertisement</div>
              <div className="text-[8px] opacity-60 mt-0.5">Header Banner</div>
            </div>
          </div>
        )}

        {/* Main Content Area with Sidebar */}
        <div className="flex">
          {/* Sidebar Ad - LEFT SIDE */}
          {aisleSettings.adSettings?.sidebar && (
            <div className="w-24 p-2 border-r" style={{ borderColor: theme.card }}>
              <div 
                className="rounded-md flex flex-col items-center justify-center text-xs h-full p-2"
                style={{ backgroundColor: theme.card, color: theme.muted, minHeight: '200px' }}
              >
                <div className="writing-mode-vertical">📢</div>
                <div className="text-[8px] opacity-60 mt-2 text-center">Sidebar</div>
                <div className="text-[8px] opacity-60">Ad</div>
              </div>
            </div>
          )}

          {/* Main Products Area */}
          <div className={cn("flex-1 p-4 space-y-4")}>
            {/* Collections or Products Grid */}
            {showAsCollections ? (
              // Show ALL Collections (not just first 2)
              collections.map((collection, collectionIdx) => {
                const collectionProducts = userProducts.filter(p => collection.productIds.includes(p.id)).slice(0, 6);
                let productIndex = 0;
                
                return (
                  <div key={collection.id}>
                    {collection.showHeader && (
                      <div className="mb-3">
                        <h3 className="text-sm font-semibold" style={{ color: theme.text }}>{collection.name}</h3>
                        {collection.description && (
                          <p className="text-xs mt-0.5" style={{ color: theme.muted }}>{collection.description}</p>
                        )}
                      </div>
                    )}
                    {collectionProducts.length > 0 ? (
                      <div className={cn(
                        "grid gap-2",
                        collection.columns === 2 ? 'grid-cols-2' : 
                        collection.columns === 4 ? 'grid-cols-4' : 'grid-cols-3'
                      )}>
                        {collectionProducts.map((product) => {
                          productIndex++;
                          // Show in-grid ad in collections too
                          const showAd = aisleSettings.adSettings?.inGrid && 
                                       productIndex > 0 && 
                                       productIndex % (aisleSettings.adSettings?.inGridFrequency || 8) === 0;
                          
                          return (
                            <React.Fragment key={product.id}>
                              <ProductCard 
                                product={product} 
                                theme={theme} 
                                accentColor={accentColor}
                                cardStyle={aisleSettings.cardStyle}
                                showSalesCounter={aisleSettings.showSalesCounter}
                                allowReviews={aisleSettings.allowReviews}
                              />
                              {showAd && (
                                <div 
                                  className="rounded-md flex flex-col items-center justify-center text-xs p-2"
                                  style={{ backgroundColor: theme.card, color: theme.muted, minHeight: '120px' }}
                                >
                                  <div>📢 Ad</div>
                                  <div className="text-[8px] opacity-60 mt-1">In-Grid</div>
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    ) : (
                      <div 
                        className="border-2 border-dashed rounded-lg p-6 text-center"
                        style={{ borderColor: theme.muted + '40', color: theme.muted }}
                      >
                        <p className="text-xs">No products in this collection yet</p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              // Show all products
              <div>
                <h3 className="text-sm font-semibold mb-3" style={{ color: theme.text }}>
                  All Products
                  <span className="text-xs font-normal ml-2" style={{ color: theme.muted }}>
                    ({aisleSettings.defaultSort || 'newest'})
                  </span>
                </h3>
                <div className={cn(
                  "grid gap-2",
                  aisleSettings.productsPerRow === 2 ? 'grid-cols-2' : 
                  aisleSettings.productsPerRow === 4 ? 'grid-cols-4' : 'grid-cols-3'
                )}>
                  {productsToShow.map((product, idx) => {
                    // Show in-grid ad after certain products
                    const showAd = aisleSettings.adSettings?.inGrid && 
                                 idx > 0 && 
                                 idx % (aisleSettings.adSettings?.inGridFrequency || 8) === 0;
                    
                    return (
                      <React.Fragment key={product.id}>
                        {showAd && (
                          <div 
                            className="rounded-md flex flex-col items-center justify-center text-xs p-2"
                            style={{ backgroundColor: theme.card, color: theme.muted, minHeight: '120px' }}
                          >
                            <div>📢 Ad</div>
                            <div className="text-[8px] opacity-60 mt-1">In-Grid</div>
                          </div>
                        )}
                        <ProductCard 
                          product={product} 
                          theme={theme} 
                          accentColor={accentColor}
                          cardStyle={aisleSettings.cardStyle}
                          showSalesCounter={aisleSettings.showSalesCounter}
                          allowReviews={aisleSettings.allowReviews}
                        />
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Ad */}
          {aisleSettings.adSettings?.sidebar && (
            <div className="w-24 p-2 border-l" style={{ borderColor: theme.card }}>
              <div 
                className="rounded-md flex flex-col items-center justify-center text-xs h-full p-2"
                style={{ backgroundColor: theme.card, color: theme.muted, minHeight: '200px' }}
              >
                <div className="writing-mode-vertical">📢</div>
                <div className="text-[8px] opacity-60 mt-2 text-center">Sidebar</div>
                <div className="text-[8px] opacity-60">Ad</div>
              </div>
            </div>
          )}
        </div>

        {/* Floating Tip Button */}
        {aisleSettings.tipJarEnabled && (aisleSettings.tipPlacement === 'floating' || aisleSettings.tipPlacement === 'both') && (
          <div className="fixed bottom-4 right-4" style={{ zIndex: 50 }}>
            <button
              className="px-3 py-2 rounded-full shadow-lg text-xs font-medium text-white flex items-center gap-1.5"
              style={{ backgroundColor: accentColor }}
            >
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">{aisleSettings.tipButtonText || 'Support'}</span>
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 text-center border-t" style={{ borderColor: theme.card }}>
          {aisleSettings.showPoweredBy && (
            <p className="text-xs" style={{ color: theme.muted }}>
              Powered by <span style={{ color: accentColor }}>MetaWork</span>
            </p>
          )}
        </div>
      </div>
    );
  };

  if (fullscreen) {
    return (
      <Dialog open={fullscreen} onOpenChange={() => onCloseFullscreen && onCloseFullscreen()}>
        <DialogContent className="max-w-6xl h-[90vh] overflow-auto p-0">
          <Button
            className="absolute top-4 right-4 z-10"
            variant="secondary"
            size="icon"
            onClick={onCloseFullscreen}
          >
            <X className="h-4 w-4" />
          </Button>
          <div className="p-8 flex items-center justify-center">
            <PreviewContent />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <div className="flex justify-center overflow-auto">
      <PreviewContent />
    </div>
  );
}

function ProductCard({ product, theme, accentColor, cardStyle, showSalesCounter, allowReviews }) {
  return (
    <div className="rounded-md overflow-hidden hover:shadow-lg transition-shadow" style={{ backgroundColor: theme.card }}>
      <div className="relative">
        <img src={product.imageUrl} alt={product.name} className="w-full aspect-square object-cover" />
        {product.status === 'live' && cardStyle !== 'minimal' && (
          <Badge className="absolute top-1 right-1 text-[8px] px-1 py-0" style={{ backgroundColor: accentColor }}>
            Live
          </Badge>
        )}
      </div>
      <div className="p-2">
        <div className="text-xs font-medium truncate" style={{ color: theme.text }}>{product.name}</div>
        <div className="text-xs font-bold mt-0.5" style={{ color: accentColor }}>${product.price}</div>
        
        {cardStyle === 'standard' && (
          <div className="text-[9px] mt-1 opacity-70" style={{ color: theme.muted }}>
            by {product.creatorSlug || 'Creator'}
          </div>
        )}
        
        {cardStyle === 'detailed' && (
          <>
            <div className="text-[9px] mt-1 opacity-70" style={{ color: theme.muted }}>
              by {product.creatorSlug || 'Creator'}
            </div>
            <div className="text-[9px] mt-1 line-clamp-2" style={{ color: theme.muted }}>
              {product.description || 'Premium quality product with excellent design'}
            </div>
          </>
        )}
        
        {showSalesCounter && cardStyle !== 'minimal' && (
          <div className="flex items-center gap-1 mt-1">
            <div className="text-[9px]" style={{ color: theme.muted }}>{product.salesCount || 0} sold</div>
          </div>
        )}
        
        {allowReviews && cardStyle === 'detailed' && (
          <div className="flex items-center gap-1 mt-1">
            <Star className="h-2.5 w-2.5" style={{ color: accentColor, fill: accentColor }} />
            <div className="text-[9px]" style={{ color: theme.muted }}>4.8 (12)</div>
          </div>
        )}
      </div>
    </div>
  );
}
