'use client';

import { CartProvider } from '@/lib/CartContext';
import { Toaster } from 'sonner';

export default function ShowroomLayout({ children }) {
  return (
    <CartProvider>
      {children}
      <Toaster position="top-center" richColors />
    </CartProvider>
  );
}