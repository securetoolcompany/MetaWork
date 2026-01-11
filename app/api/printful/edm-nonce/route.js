import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // Origin must match your current browser URL exactly
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    const response = await fetch('https://api.printful.com/embedded-designer/nonces', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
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
      console.error('[Printful Error Log]:', data);
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // THE FIX: Accessing result.token for the stable v1 API
    return NextResponse.json({ 
      nonce: data.result.token, 
      origin: origin 
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}