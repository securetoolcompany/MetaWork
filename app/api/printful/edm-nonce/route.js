import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // 1. Determine the correct origin for Vercel/Local
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // 2. Request Nonce from Printful
    const response = await fetch('https://api.printful.com/v2/embedded-designer-tokens', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        external_product_id: externalProductId,
        external_customer_id: externalCustomerId,
        origin: origin, // Must match the browser's URL exactly
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[Nonce API Error]', data);
      return NextResponse.json({ error: data.error?.message || 'Printful rejected request' }, { status: 400 });
    }

    // 3. Return the specific string 'token' as 'nonce'
    return NextResponse.json({ 
      nonce: data.data.token, // Ensure you are accessing the correct path in Printful V2 response
      origin: origin 
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}