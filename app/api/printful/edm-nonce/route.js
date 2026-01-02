import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_BASE_URL = 'https://api.printful.com';

/**
 * POST /api/printful/edm-nonce
 * Generate a nonce for the Printful Embedded Design Maker
 * Accessible by anonymous AND authenticated users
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

    // Try to get authenticated user info
    let externalCustomerId = providedCustomerId || null;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (token) {
      const decoded = verifyToken(token);
      if (decoded?.userId) {
        externalCustomerId = decoded.userId;
      }
    }

    // Get IP address and User-Agent for the nonce request
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                      request.headers.get('x-real-ip') ||
                      '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || 'MetaWork/1.0';

    // Build the nonce request payload
    const noncePayload = {
      external_product_id: externalProductId,
      ip_address: ipAddress,
      user_agent: userAgent
    };

    // Only include external_customer_id if authenticated
    if (externalCustomerId) {
      noncePayload.external_customer_id = externalCustomerId;
    }

    console.log('Requesting EDM nonce with payload:', {
      ...noncePayload,
      ip_address: '***' // redact for logs
    });

    // Request nonce from Printful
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
    
    if (!data.result?.nonce) {
      console.error('No nonce in response:', data);
      return NextResponse.json(
        { error: 'No nonce returned from Printful' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      nonce: data.result.nonce,
      externalProductId,
      isAuthenticated: !!externalCustomerId
    });

  } catch (error) {
    console.error('EDM Nonce API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
