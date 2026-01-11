import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // 1. Identify origin (must match browser URL exactly)
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // 2. STABLE V1 ENDPOINT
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
      console.error('[Printful v1 Rejection]', data);
      return NextResponse.json(
        { error: data.error?.message || 'Printful v1 Handshake Rejected' },
        { status: 400 }
      );
    }

    // 3. V1 RESPONSE MAPPING
    return NextResponse.json({
      nonce: data.result.token, // v1 uses result.token
      origin: origin,
    });

  } catch (error) {
    console.error('[Nonce API Error]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}