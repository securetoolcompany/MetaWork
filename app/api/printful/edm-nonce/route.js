import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * POST /api/printful/edm-nonce
 * Generate a nonce for the Printful Embedded Design Maker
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
    
    // Check Authorization Header or Cookie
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

    // --- 2. Fallback for Guests ---
    // IMPORTANT: Printful hides the Save button if external_customer_id is missing.
    // If we don't have a real user ID, we generate a persistent session ID.
    if (!finalCustomerId) {
      finalCustomerId = "guest_" + externalProductId.substring(0, 8);
    }

    // --- 3. Gather Meta Data ---
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                      request.headers.get('x-real-ip') ||
                      '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'MetaWork/1.0';

    // --- 4. Build Payload ---
    const noncePayload = {
      external_product_id: externalProductId,
      external_customer_id: finalCustomerId, // This makes the "Save" button show up
      ip_address: ipAddress,
      user_agent: userAgent
    };

    console.log('[API] Requesting EDM nonce for:', finalCustomerId);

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
      externalProductId,
      isAuthenticated: !!token && finalCustomerId.startsWith('user_')
    });

  } catch (error) {
    console.error('EDM Nonce API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}