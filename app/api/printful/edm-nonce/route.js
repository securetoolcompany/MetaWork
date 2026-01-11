import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    const response = await fetch('https://api.printful.com/embedded-designer/nonces', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      body: JSON.stringify({
        external_product_id: String(externalProductId),
        external_customer_id: String(externalCustomerId || 'guest'),
        origin: origin,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Printful API Rejection]:', data);
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // ROBUST EXTRACTION: Try v1 path, then v2 path as fallback
    const extractedToken = data.result?.token || data.data?.token;

    if (!extractedToken) {
      console.error('[Token Missing] Full Response:', JSON.stringify(data));
      return NextResponse.json({ error: 'Token not found in Printful response' }, { status: 500 });
    }

    return NextResponse.json({ 
      nonce: extractedToken, 
      origin: origin 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}