'use client';

import ProductOwnerView from '@/components/vault/ProductOwnerView';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

export default function ProductOwnerModal(props) {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-6xl h-[92vh] overflow-y-auto bg-[#020617] border-emerald-500/20 text-white p-0">
        <DialogTitle className="sr-only">Product Management</DialogTitle>
        
        {/* We pass the ID from the URL directly into your management component */}
        <ProductOwnerView productId={props.params.id} />
      </DialogContent>
    </Dialog>
  );
}