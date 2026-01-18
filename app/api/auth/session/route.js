import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';

// Get session from cookie
export async function GET(request) {
  try {
    console.log('=== SESSION CHECK START ===');
    
    // Log all cookies
    const allCookies = request.cookies.getAll();
    console.log('All cookies received:', allCookies.map(c => ({ name: c.name, hasValue: !!c.value })));
    
    const token = request.cookies.get('auth_token')?.value;
    
    if (!token) {
      console.log('No auth_token cookie found');
      return NextResponse.json({ user: null });
    }
    
    console.log('Auth token found, length:', token.length);
    
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      console.log('Token verification failed or no userId');
      return NextResponse.json({ user: null });
    }
    
    console.log('Token decoded successfully:', { userId: decoded.userId, email: decoded.email });
    
    const { db } = await connectToDatabase();
    const user = await db.collection('users').findOne({ id: decoded.userId });
    
    if (!user) {
      console.log('User not found in database for userId:', decoded.userId);
      return NextResponse.json({ user: null });
    }
    
    console.log('User found in database:', { id: user.id, email: user.email });
    console.log('=== SESSION CHECK END - USER AUTHENTICATED ===');
    
    return NextResponse.json({
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        name: user.name,
        image: user.image,
        membershipTier: user.membershipTier
      }
    });
  } catch (error) {
    console.error('Session fetch error:', error);
    return NextResponse.json({ user: null });
  }
}
