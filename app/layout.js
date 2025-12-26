'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import Sidebar from '@/components/layout/Sidebar';
import { usePathname } from 'next/navigation';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isPublicAisle = pathname?.startsWith('/aisle/');
  const isShowroom = pathname?.startsWith('/showroom');

  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        {isPublicAisle || isShowroom ? (
          // Public aisle layout - no sidebar
          <>
            {children}
            <Toaster position="top-right" duration={2000} closeButton />
          </>
        ) : (
          // App layout - with sidebar
          <div className="flex h-screen bg-background">
            <Sidebar />
            <main className="flex-1 overflow-auto">
              {children}
            </main>
            <Toaster position="top-right" duration={2000} closeButton />
          </div>
        )}
      </body>
    </html>
  );
}
