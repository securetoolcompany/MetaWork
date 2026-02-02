'use client';

import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import Sidebar from '@/components/layout/Sidebar.jsx';
import Header from '@/components/layout/Header.jsx';
import MobileSidebar from '@/components/layout/MobileSidebar.jsx';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/lib/AuthContext';
import { WalletProvider } from '@/lib/WalletContext';
import { ProductDialogProvider } from '@/app/providers/ProductDialogProvider';
import { CartProvider } from '@/contexts/CartContext';
import { useEffect } from 'react';

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isPublicAisle = pathname?.startsWith('/aisle/');
  const isShowroom = pathname?.startsWith('/showroom');
  const isLogin = pathname?.startsWith('/login');
  const isPublicProfile = pathname?.startsWith('/profile/') && !pathname?.includes('/edit');

  // Initialize database indexes on first load
  useEffect(() => {
    fetch('/api/init').catch(console.error);
  }, []);

  return (
    <html lang="en" className="dark" dir="ltr">
      <body className={"font-sans"}>
        <AuthProvider>
          <WalletProvider>
            <CartProvider>
              <ProductDialogProvider>
                {isPublicAisle || isShowroom || isLogin || isPublicProfile ? (
                  <>
                    <Header />
                    {children}
                  </>
                ) : (
                  <div className="flex h-screen bg-background text-foreground">
                    <Sidebar />
                    <div className="flex-1 flex flex-col overflow-hidden">
                      <Header />
                      <main className="flex-1 overflow-auto bg-slate-900/50">
                        {children}
                      </main>
                    </div>
                  </div>
                )}
                {/* Toaster ONCE at the end */}
<Toaster 
  position="top-right" 
  duration={8000} 
  closeButton 
  richColors 
  visibleToasts={1}
  toastOptions={{
    style: {
      background: '#1e293b',
      color: '#fff',
      border: '1px solid rgba(255,255,255,0.1)'
    }
  }}
/>

              </ProductDialogProvider>
            </CartProvider>
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
