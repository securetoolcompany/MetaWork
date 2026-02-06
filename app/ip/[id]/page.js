'use client';

import IPAssetPage from '@/app/ip/[id]/page';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

export default function IPAssetModal(props) {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden">
        <DialogTitle className="sr-only">IP Asset Details</DialogTitle>
        <IPAssetPage params={props.params} />
      </DialogContent>
    </Dialog>
  );
}
