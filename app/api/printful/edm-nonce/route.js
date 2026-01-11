import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Prevent Next.js from caching empty responses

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

    // If the response is not 200, log the error and return it
    if (!response.ok) {
      console.error('[Printful API Error]:', data);
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // THE FIX: Ensure we specifically return 'nonce' from the 'result.token' path
    return NextResponse.json({ 
      nonce: data.result?.token || null, // Check the 'result' object specifically
      origin: origin 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}