import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export default function AisleLayout({ children }) {
  return (
    <div className={inter.className}>
      {children}
      <Toaster position="top-center" richColors />
    </div>
  );
}
