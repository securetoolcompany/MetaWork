import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const walletFilter = searchParams.get('wallet'); 

    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;

    if (!token) return NextResponse.json({ error: 'Auth required' }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded?.userId) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { db } = await connectToDatabase();

    // STRICT FILTER: Match ownerId from token
    // This guarantees you ONLY see your own IPs
    const query = { ownerId: decoded.userId };

    // Optional extra filter (AND condition, so it restricts further, doesn't expand)
    if (walletFilter) {
      query.ownerWallet = walletFilter;
    }

    const ipAssets = await db.collection('ip_assets')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, ipAssets });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}