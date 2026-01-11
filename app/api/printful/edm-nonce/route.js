import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // 1. Identify the exact origin (must match browser URL for security)
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    if (!process.env.PRINTFUL_API_KEY) {
       console.error('[Nonce API] Missing PRINTFUL_API_KEY');
       return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    // 2. Request token from Printful V2
    const response = await fetch('https://api.printful.com/v2/embedded-designer-tokens', {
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

    // 3. Debugging: Log the raw response in Vercel to see exact rejection reason
    console.log('[Printful raw response]', response.status, JSON.stringify(data, null, 2));

    if (!response.ok) {
      return NextResponse.json({ 
        error: data.error?.message || 'Printful Handshake Rejected' 
      }, { status: 400 });
    }

    // 4. Return the nonce as a plain string
    return NextResponse.json({ 
      nonce: data.data.token, 
      origin: origin 
    });

  } catch (error) {
    console.error('[Nonce API Internal Error]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}