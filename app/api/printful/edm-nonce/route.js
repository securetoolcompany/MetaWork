import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // 1. Precise Origin Detection
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    if (!process.env.PRINTFUL_API_KEY) {
       console.error('[Nonce API] Missing PRINTFUL_API_KEY in environment');
       return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    // 2. Request token from Printful V2 endpoint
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

    // 3. LOG THIS: Check your Vercel/Terminal logs for this output
    console.log('[Printful Handshake Response]', response.status, JSON.stringify(data, null, 2));

    if (!response.ok) {
      // Forward the specific Printful error message to the frontend
      return NextResponse.json({ 
        error: data.error?.message || 'Printful Handshake Rejected' 
      }, { status: 400 });
    }

    // 4. Extract token from the correct V2 path
    return NextResponse.json({ 
      nonce: data.data.token, 
      origin: origin 
    });

  } catch (error) {
    console.error('[Nonce API Internal Error]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}