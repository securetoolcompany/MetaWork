'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet, Store } from 'lucide-react';
import { toast } from 'sonner';
import MobileSidebar from './MobileSidebar';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function Header({ title }) {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');

  const connectWallet = () => {
    // Simulate wallet connection
    setTimeout(() => {
      setWalletConnected(true);
      setWalletAddress('0x742d...3f8a');
      toast.success('Wallet connected successfully!', {
        description: 'Algorand wallet connected'
      });
    }, 500);
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 md:px-8">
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
        
        <Button
          onClick={connectWallet}
          disabled={walletConnected}
          size="sm"
          className={cn(
            'text-xs md:text-sm',
            walletConnected ? 'bg-green-600 hover:bg-green-700' : ''
          )}
        >
          <Wallet className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">{walletConnected ? walletAddress : 'Connect Wallet'}</span>
          <span className="sm:hidden">{walletConnected ? 'Connected' : 'Connect'}</span>
        </Button>
      </div>
    </header>
  );
}
