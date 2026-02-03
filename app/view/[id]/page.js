import { getAsset } from '@/lib/db'; // Your DB helper
import ProductDetailPage from './ProductDetailPage'; // Your existing code
import IPVaultPage from './IPVaultPage'; // Your IP/Vault code

export default async function UnifiedView({ params }) {
  const { id } = await params;
  const asset = await getAsset(id);

  if (!asset) return <div>Asset Not Found</div>;

  // Check if it's a product or raw IP
  const isProduct = asset.type === 'product' || !!asset.baseProduct;

  return (
    <>
      {isProduct ? (
        <ProductDetailPage initialData={asset} />
      ) : (
        <IPVaultPage initialData={asset} />
      )}
    </>
  );
}