import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // Ensure we have an origin for the security handshake
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    if (!process.env.PRINTFUL_API_KEY) {
       return NextResponse.json({ error: 'Server missing API Key' }, { status: 500 });
    }

    // Requesting the token from Printful API V2
    const response = await fetch('https://api.printful.com/v2/embedded-designer-tokens', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        external_product_id: String(externalProductId), // Ensure string format
        external_customer_id: String(externalCustomerId || 'guest'),
        origin: origin,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Printful Nonce Error]', data);
      // Return the specific error from Printful so the frontend can show it
      return NextResponse.json({ 
        error: data.error?.message || 'Printful Handshake Rejected' 
      }, { status: 400 });
    }

    // V2 Response path is data.data.token
    return NextResponse.json({ 
      nonce: data.data.token, 
      origin: origin 
    });

  } catch (error) {
    console.error('[Nonce API Internal Error]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}