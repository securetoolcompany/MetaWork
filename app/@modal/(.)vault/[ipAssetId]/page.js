'use client';

import VaultPage from '@/app/vault/[ipAssetId]/page';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

export default function VaultModal(props) {
  const router = useRouter();

  // When the dialog closes, we go back to the gallery
  const handleClose = () => {
    router.back();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-slate-900 border-slate-800 text-white">
        {/* Screen reader title for accessibility */}
        <DialogTitle className="sr-only">Vault Details</DialogTitle>
        
        {/* This is the exact same page you already built. 
           Next.js will pass the 'params' (the ipAssetId) automatically.
        */}
        <VaultPage params={props.params} />
      </DialogContent>
    </Dialog>
  );
}