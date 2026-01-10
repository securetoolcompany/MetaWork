import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * POST /api/printful/edm-nonce
 * Generates a nonce for the Printful Embedded Design Maker
 * Updated to handle dynamic origins for Vercel Preview branches
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { externalProductId, externalCustomerId: providedCustomerId } = body;

    if (!externalProductId) {
      return NextResponse.json(
        { error: 'externalProductId is required' },
        { status: 400 }
      );
    }

    // --- 1. Identify the User ---
    let finalCustomerId = providedCustomerId || null;
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;

    if (token) {
      try {
        const decoded = verifyToken(token);
        if (decoded?.userId) {
          finalCustomerId = decoded.userId;
        }
      } catch (e) {
        console.warn("[Nonce API] Token verification failed, proceeding as guest.");
      }
    }

    // Printful requires an external_customer_id to display the "Save" button
    if (!finalCustomerId) {
      finalCustomerId = "guest_" + externalProductId.substring(0, 8);
    }

    // --- 2. Dynamic Origin Detection (Critical for Vercel) ---
    // Capture the exact origin of the requester to prevent "Incorrect event origin" errors
    const originHeader = request.headers.get('origin') || request.headers.get('referer');
    let cleanOrigin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (originHeader) {
      try {
        cleanOrigin = new URL(originHeader).origin;
      } catch (e) {
        console.warn("[Nonce API] Could not parse origin header, using fallback.");
      }
    }

    // --- 3. Gather Metadata ---
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                      request.headers.get('x-real-ip') ||
                      '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'MetaWork/1.0';

    // --- 4. Build v2 Compatible Payload ---
    const noncePayload = {
      external_product_id: externalProductId,
      external_customer_id: finalCustomerId,
      origin: cleanOrigin, // Strictly binds the nonce to the current deployment URL
      ip_address: ipAddress,
      user_agent: userAgent
    };

    console.log(`[API] Requesting EDM nonce for ${finalCustomerId} at origin ${cleanOrigin}`);

    // --- 5. Call Printful ---
    const response = await fetch(`${PRINTFUL_BASE_URL}/embedded-designer/nonces`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(noncePayload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Printful Nonce API Error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to generate EDM nonce', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      nonce: data.result?.nonce,
      origin: cleanOrigin, // Return the origin so the frontend can match it
      externalProductId,
      isAuthenticated: !!token && !finalCustomerId.startsWith('guest_')
    });

  } catch (error) {
    console.error('EDM Nonce API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}