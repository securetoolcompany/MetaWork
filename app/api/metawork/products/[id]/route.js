import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic'; 

export async function GET(request, { params }) {
  console.log('[METAWORK DEBUG] Initializing handler');

  try {
    const { id } = await params;
    console.log('[METAWORK DEBUG] Resolved ID:', id);

    if (!id || id === 'undefined') {
      return NextResponse.json({ success: false, error: 'Invalid or missing ID' }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // 1) Always resolve local product first by MetaWork id
    const localProduct = await db.collection('products').findOne({ id });

    if (!localProduct) {
      // optional: still try treating id as a raw Printful product id
      const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
        headers: {
          Authorization: `Bearer ${process.env.PRINTFUL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        next: { revalidate: 0 },
      });

      if (!pfRes.ok) {
        console.error('[METAWORK DEBUG] Local + Printful Not Found');
        return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
      }

      const pfData = await pfRes.json();
      return NextResponse.json({
        success: true,
        product: {
          ...pfData.result.product,
          variants: pfData.result.variants ?? [],
          lastUpdated: new Date().toISOString(),
        },
      });
    }

    // 2) We have a local product: optionally enrich with Printful using catalogProductId
    let pfData = null;
    if (localProduct.catalogProductId) {
      const pfRes = await fetch(
        `https://api.printful.com/products/${localProduct.catalogProductId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.PRINTFUL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          next: { revalidate: 0 },
        }
      );

      if (pfRes.ok) {
        pfData = await pfRes.json();
      } else {
        console.warn('[METAWORK DEBUG] Printful Not Found for catalogProductId', localProduct.catalogProductId);
      }
    }

    const mergedProduct = {
      ...localProduct,
      ...(pfData?.result?.product ?? {}),
      variants: pfData?.result?.variants ?? [],
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error('[METAWORK DEBUG] Route Error:', e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
