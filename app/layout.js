'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import Sidebar from '@/components/layout/Sidebar';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/lib/AuthContext';
import { WalletProvider } from '@/lib/WalletContext';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isPublicAisle = pathname?.startsWith('/aisle/');
  const isShowroom = pathname?.startsWith('/showroom');
  const isLogin = pathname?.startsWith('/login');
  const isPublicProfile = pathname?.startsWith('/profile/') && !pathname?.includes('/edit');

  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          <WalletProvider>
            {isPublicAisle || isShowroom || isLogin || isPublicProfile ? (
              // Public layout - no sidebar
              <>
                {children}
                <Toaster position="top-right" duration={8000} closeButton richColors />
              </>
            ) : (
              // App layout - with sidebar
              <div className="flex h-screen bg-background">
                <Sidebar />
                <main className="flex-1 overflow-auto">
                  {children}
                </main>
                <Toaster position="top-right" duration={8000} closeButton richColors />
              </div>
            )}
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

