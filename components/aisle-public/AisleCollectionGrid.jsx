'use client';

import AisleProductCard from './AisleProductCard';

export default function AisleCollectionGrid({ collection, products, settings, accentColor }) {
  if (products.length === 0) return null;

  return (
    <div className="mb-12">
      {/* Collection Header */}
      {collection.showHeader && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2" style={{ color: accentColor }}>
            {collection.name}
          </h2>
          {collection.description && (
            <p className="text-muted-foreground">{collection.description}</p>
          )}
        </div>
      )}

      {/* Products Grid */}
      <div 
        className="grid gap-6" 
        style={{ 
          gridTemplateColumns: `repeat(${collection.columns || settings.productsPerRow}, minmax(0, 1fr))` 
        }}
      >
        {products.map((product) => (
          <AisleProductCard
            key={product.id}
            product={product}
            cardStyle={settings.cardStyle}
            accentColor={accentColor}
            showReviews={settings.allowReviews}
            showSalesCounter={settings.showSalesCounter}
          />
        ))}
      </div>
    </div>
  );
}