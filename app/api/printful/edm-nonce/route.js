import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // 1. Detect the exact origin from the browser
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // 2. Request token from stable v1 endpoint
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
        origin: origin, // THIS MUST MATCH DASHBOARD EXACTLY
      }),
    });

    const data = await response.json();

    // 3. LOGGING: Find this in Vercel Logs to see the real reason
    console.log('[Printful Handshake Response]:', JSON.stringify(data, null, 2));

    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // 4. Token Extraction
    const token = data.result?.token || data.data?.token;

    if (!token) {
      // If we reach here, Printful sent a 200 but 'result.token' is missing
      return NextResponse.json({ 
        error: `Token missing. Verify that ${origin} is whitelisted in Printful.` 
      }, { status: 500 });
    }

    return NextResponse.json({ nonce: token, origin });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}