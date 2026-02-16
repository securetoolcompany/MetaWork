import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { externalProductId, externalCustomerId } = await req.json();
    let origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;
    origin = origin.trim().replace(/\/$/, ""); 

    console.log('🔐 Nonce Request:', {
      externalProductId,
      externalCustomerId,
      origin,
      hasApiKey: !!process.env.PRINTFUL_API_KEY
    });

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
    
    console.log('📦 Printful Response:', {
      status: response.status,
      ok: response.ok,
      data: data
    });
    
    if (!response.ok) {
      console.error('❌ Printful nonce error:', data);
      return NextResponse.json({ error: data.error?.message || 'Handshake failed' }, { status: 400 });
    }

    const token = data.result?.nonce?.nonce;
    if (!token) {
      console.error('❌ No nonce in response:', data);
      return NextResponse.json({ error: 'Token path mismatch' }, { status: 500 });
    }

    console.log('✅ Nonce generated:', token.substring(0, 10) + '...');
    return NextResponse.json({ nonce: token, origin: origin });
  } catch (error) {
    console.error('❌ Nonce API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
