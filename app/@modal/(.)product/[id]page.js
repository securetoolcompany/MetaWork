'use client';

import ProductPage from '@/app/product/[id]/page';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

export default function ProductModal(props) {
  const router = useRouter();

  // When the user clicks outside or hits 'X', we return to the gallery
  const handleClose = () => {
    router.back();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-slate-900 border-slate-800 text-white p-0">
        <DialogTitle className="sr-only">Product Details</DialogTitle>
        
        {/* Reusing your Product Page logic. 
            'id' is automatically extracted from props.params 
        */}
        <ProductPage params={props.params} />
      </DialogContent>
    </Dialog>
  );
}