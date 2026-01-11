import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    
    // Exact origin detection is required for v1 handshake security
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;

    // DEBUG: Compare these values in your logs to your old working code
    console.log('[DEBUG] Outbound Payload:', {
      external_product_id: externalProductId,
      origin: origin
    });

    const response = await fetch('https://api.printful.com/embedded-designer/nonces', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      body: JSON.stringify({
        // Ensure this matches the format (UUID vs String) previously used
        external_product_id: String(externalProductId), 
        external_customer_id: String(externalCustomerId || 'guest'),
        origin: origin,
      }),
    });

    const data = await response.json();

    // CRITICAL: Look for "Invalid origin" or "Access denied" here
    console.log('[Printful Raw Body]:', JSON.stringify(data, null, 2));

    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    // Capture token from the stable v1 result path
    const token = data.result?.token;

    if (!token) {
      return NextResponse.json({ 
        error: 'Printful accepted the request but issued no token. Check origin whitelist.' 
      }, { status: 500 });
    }

    return NextResponse.json({ nonce: token, origin });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}