import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

export async function POST(request) {
  try {
    const body = await request.json();
    const { externalProductId, externalCustomerId: providedCustomerId } = body;

    if (!externalProductId) {
      return NextResponse.json({ error: 'externalProductId is required' }, { status: 400 });
    }

    // --- 1. Identify Origin (Crucial for Vercel/Preview) ---
    const originHeader = request.headers.get('origin') || request.headers.get('referer');
    let cleanOrigin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    if (originHeader) {
      try {
        cleanOrigin = new URL(originHeader).origin;
      } catch (e) {
        console.warn("[Nonce API] Could not parse origin header.");
      }
    }

    // --- 2. Identify User ---
    let finalCustomerId = providedCustomerId || null;
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;

    if (token) {
      try {
        const decoded = verifyToken(token);
        if (decoded?.userId) finalCustomerId = decoded.userId;
      } catch (e) {
        console.warn("[Nonce API] Token verification failed.");
      }
    }

    if (!finalCustomerId) {
      finalCustomerId = "guest_" + externalProductId.substring(0, 8);
    }

    // --- 3. Request Nonce bound to this origin ---
    const response = await fetch(`${PRINTFUL_BASE_URL}/embedded-designer/nonces`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        external_product_id: externalProductId,
        external_customer_id: finalCustomerId,
        origin: cleanOrigin, // Strictly binds nonce to current URL
        ip_address: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1',
        user_agent: request.headers.get('user-agent') || 'MetaWork/1.0'
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to generate nonce');

    return NextResponse.json({
      success: true,
      nonce: data.result?.nonce,
      origin: cleanOrigin, // Returned for frontend matching
      externalProductId
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}