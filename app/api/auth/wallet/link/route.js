import { NextResponse } from 'next/server';
import { verifyToken, linkWalletToUser } from '@/lib/auth';
import { verifySignature } from '@/lib/signing';
import { connectToDatabase } from '@/lib/mongodb';
import { isValidAddress } from '@/lib/algorand';

// Link wallet to existing account
export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization required' },
        { status: 401 }
      );
    }
    
    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { walletAddress, signature } = body;
    
    if (!walletAddress || !signature) {
      return NextResponse.json(
        { error: 'Wallet address and signature are required' },
        { status: 400 }
      );
    }
    
    if (!isValidAddress(walletAddress)) {
      return NextResponse.json(
        { error: 'Invalid wallet address' },
        { status: 400 }
      );
    }
    
    // Get the stored nonce
    const { db } = await connectToDatabase();
    const nonceRecord = await db.collection('auth_nonces').findOne({ walletAddress });
    
    if (!nonceRecord || new Date() > nonceRecord.expiresAt) {
      return NextResponse.json(
        { error: 'Invalid or expired authentication request' },
        { status: 400 }
      );
    }
    
    // Verify the signature
    const signatureBytes = typeof signature === 'string'
      ? new Uint8Array(Buffer.from(signature, 'base64'))
      : new Uint8Array(signature);
    
    const isValid = await verifySignature(
      signatureBytes,
      nonceRecord.message,
      walletAddress
    );
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }
    
    // Delete the used nonce
    await db.collection('auth_nonces').deleteOne({ walletAddress });
    
    // Link wallet to user
    const user = await linkWalletToUser(decoded.userId, walletAddress);
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        name: user.name,
        membershipTier: user.membershipTier
      }
    });
  } catch (error) {
    console.error('Wallet linking error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to link wallet' },
      { status: 500 }
    );
  }
}
