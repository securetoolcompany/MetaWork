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
import { CartProvider } from '@/contexts/CartContext'; // ADD THIS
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
            <CartProvider> {/* ADD THIS WRAPPER */}
              <ProductDialogProvider>
                {isPublicAisle || isShowroom || isLogin || isPublicProfile ? (
                  <>
                    <Header />
                    {children}
                    <Toaster position="top-right" duration={8000} closeButton richColors />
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
                    <Toaster position="top-right" duration={8000} closeButton richColors />
                  </div>
                )}
              </ProductDialogProvider>
            </CartProvider> {/* CLOSE THE WRAPPER */}
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
