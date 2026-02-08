'use client';

import { FC } from 'react';
import ProductPage from '@/app/products/[id]/page';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

type ProductModalProps = {
  params: {
    id: string;
  };
};

const ProductModal: FC<ProductModalProps> = ({ params }) => {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-slate-900 border-slate-800 text-white p-0">
        <DialogTitle className="sr-only">Product Details</DialogTitle>
        <ProductPage params={params} />
      </DialogContent>
    </Dialog>
  );
};

export default ProductModal;
