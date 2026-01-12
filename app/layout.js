import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/lib/AuthContext';
import { WalletProvider } from '@/lib/WalletContext';
import AppShell from '@/components/layout/AppShell'; 

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" dir="ltr">
      <body className="font-sans">
        <AuthProvider>
          <WalletProvider>
            <AppShell>{children}</AppShell>
            <Toaster position="top-right" duration={8000} closeButton richColors />
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}