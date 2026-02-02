'use client';

import { Button } from '@/components/ui/button';
import { Wallet, Store, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import MobileSidebar from './MobileSidebar';
import CartButton from '@/components/cart/CartButton';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { useWallet } from '@/lib/WalletContext';
import { useEffect } from 'react';

export default function Header({ title }) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { accountAddress, isConnected, connect, isConnecting } = useWallet();

  useEffect(() => {
    console.log('Header: Auth state changed -', { isAuthenticated, user: user?.email });
  }, [isAuthenticated, user]);

  const truncateAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const handleWalletClick = async () => {
    if (isConnected) {
      // Already connected, maybe show a dropdown or navigate to settings
      toast.info('Wallet already connected');
    } else if (isAuthenticated) {
      // User is logged in but wallet not connected, connect it
      const address = await connect();
      if (address) {
        toast.success('Wallet connected!');
      }
    } else {
      // Not logged in, redirect to login
      router.push('/login');
    }
  };

  return (
<header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-card/95 backdrop-blur px-4 md:px-8">
      <div className="flex items-center gap-4">
        <MobileSidebar />
        <h2 className="text-xl md:text-2xl font-semibold text-foreground">{title}</h2>
      </div>
      
      <div className="flex items-center gap-2">
        <Link href="/showroom" target="_blank">
          <Button variant="ghost" size="sm" className="text-xs md:text-sm gap-2">
            <Store className="h-4 w-4" />
            <span className="hidden md:inline">Showroom</span>
          </Button>
        </Link>
        
        {/* Cart Button - NEW */}
        <CartButton />
        
        {/* Debug info - remove after fixing */}
        <div className="text-xs text-muted-foreground hidden md:block">
          Auth: {isAuthenticated ? '✓' : '✗'}
        </div>

        {isAuthenticated ? (
          <Button
            onClick={handleWalletClick}
            size="sm"
            disabled={isConnecting}
            className={cn(
              'text-xs md:text-sm',
              isConnected ? 'bg-green-600 hover:bg-green-700' : ''
            )}
          >
            <Wallet className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">
              {isConnecting ? 'Connecting...' : isConnected ? truncateAddress(accountAddress) : 'Connect Wallet'}
            </span>
            <span className="sm:hidden">
              {isConnecting ? '...' : isConnected ? truncateAddress(accountAddress) : 'Connect'}
            </span>
          </Button>
        ) : (
          <Button
            onClick={() => router.push('/login')}
            size="sm"
            variant="outline"
            className="text-xs md:text-sm"
          >
            <LogIn className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Sign In</span>
            <span className="sm:hidden">Sign In</span>
          </Button>
        )}
      </div>
    </header>
  );
}
