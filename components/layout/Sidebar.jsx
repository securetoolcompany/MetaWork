'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Images,
  Palette,
  Package,
  DollarSign,
  Settings,
  Store,
  Tag,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'My IP', href: '/my-ip', icon: Images },
  { name: 'Product Designer', href: '/product-designer', icon: Palette },
  { name: 'My Products', href: '/my-products', icon: Package },
  { name: 'Promotions', href: '/promotions', icon: Tag },
  { name: 'Profile Settings', href: '/profile-settings', icon: User },
  { name: 'Aisle Settings', href: '/aisle-settings', icon: Store },
  { name: 'Earnings', href: '/earnings', icon: DollarSign },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden md:flex h-screen w-60 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
          MetaWork
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-4 border border-blue-500/20">
          <p className="text-xs font-medium text-foreground mb-1">Creator Pro</p>
          <p className="text-xs text-muted-foreground">Unlock premium features</p>
        </div>
      </div>
    </div>
  );
}
