// app/providers/ProductDialogProvider.tsx
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import ProductDetailDialog from '@/components/showroom/ProductDetailDialog';

const ProductDialogContext = createContext({
  openProduct: (id) => {},
  closeProduct: () => {},
});

export function useProductDialog() {
  return useContext(ProductDialogContext);
}

export function ProductDialogProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState(null);

  const openProduct = (id) => {
    setProductId(id);
    setOpen(true);
  };

  const closeProduct = () => {
    setOpen(false);
    setProductId(null);
  };

  return (
    <ProductDialogContext.Provider value={{ openProduct, closeProduct }}>
      {children}
      {/* Global dialog lives here */}
      <ProductDetailDialog
        open={open}
        onOpenChange={(v) => {
          if (!v) closeProduct();
        }}
        productId={productId}
      />
    </ProductDialogContext.Provider>
  );
}
