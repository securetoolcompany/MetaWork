import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // Use the STABLE v1 endpoint
    const response = await fetch('https://api.printful.com/embedded-designer/nonces', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`, // Must be Bearer
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        external_product_id: String(externalProductId),
        external_customer_id: String(externalCustomerId || 'guest'),
        origin: origin,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Printful v1 Error]', data);
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // CRITICAL: v1 uses data.result.token
    return NextResponse.json({ 
      nonce: data.result.token, 
      origin: origin 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}