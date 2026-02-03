'use client';

import { use, useState, useEffect } from 'react';
import { useWallet } from '@/lib/WalletContext';
import { useAuth } from '@/lib/AuthContext';
import ProductDetailPage from '@/components/showroom/ProductDetailPage'; // Consumer View
import MyProductsInner from '@/app/my-products/page'; // We can repurpose your dashboard logic here
import { Loader2 } from 'lucide-react';

export default function SmartProductPage({ params }) {
  const { id } = use(params);
  const { accountAddress, isConnected } = useWallet();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (data.success) setProduct(data.product);
      } catch (err) {
        console.error("Failed to fetch product", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!product) return <div>Product not found.</div>;

  // --- THE GATEKEEPER LOGIC ---
  // Check if the current user is the creator of this specific product
  const isOwner = isConnected && (accountAddress === product.creatorAddress || user?.id === product.creatorId);

  return (
    <>
      {isOwner ? (
        /* OWNER VIEW: Show Stats & Edit Abilities */
        <div className="p-8">
           <div className="mb-6 bg-blue-50 border border-blue-200 p-4 rounded-lg">
             <h2 className="text-blue-800 font-bold">Owner Dashboard</h2>
             <p className="text-blue-600 text-sm">You are viewing your own product. Customers see the shop view.</p>
           </div>
           {/* Repurpose your existing dashboard stats/edit components here */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card p-4 border rounded-lg">
                <p className="text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold">{product.salesCount || 0}</p>
              </div>
              <div className="bg-card p-4 border rounded-lg">
                <p className="text-muted-foreground">Net Earnings</p>
                <p className="text-2xl font-bold text-green-600">${product.earnings?.toFixed(2) || '0.00'}</p>
              </div>
           </div>
           {/* Link to your Edit Dialog here */}
        </div>
      ) : (
        /* CONSUMER VIEW: The 'Ruby Rose' style shopping experience */
        <ProductDetailPage product={product} />
      )}
    </>
  );
}