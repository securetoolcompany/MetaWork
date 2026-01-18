import { NextResponse } from 'next/server';
import { generateToken, createOrUpdateUser } from '@/lib/auth';

// Google OAuth callback handler
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');
    
    if (error) {
      return NextResponse.redirect(new URL('/login?error=access_denied', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'));
    }
    
    if (!code) {
      return NextResponse.redirect(new URL('/login?error=no_code', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'));
    }
    
    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/google/callback`,
        grant_type: 'authorization_code'
      })
    });
    
    if (!tokenResponse.ok) {
      console.error('Token exchange failed:', await tokenResponse.text());
      return NextResponse.redirect(new URL('/login?error=token_exchange_failed', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'));
    }
    
    const tokens = await tokenResponse.json();
    
    // Get user info from Google
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` }
    });
    
    if (!userInfoResponse.ok) {
      return NextResponse.redirect(new URL('/login?error=user_info_failed', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'));
    }
    
    const googleUser = await userInfoResponse.json();
    
    // Create or update user in database
    const user = await createOrUpdateUser({
      email: googleUser.email,
      name: googleUser.name,
      image: googleUser.picture,
      googleId: googleUser.id,
      authMethod: 'google',
      lastLoginAt: new Date()
    });
    
    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      username: user.username,
      walletAddress: user.walletAddress
    });
    
    // Redirect to home with refresh flag to trigger session reload
    const response = NextResponse.redirect(
      new URL('/?refresh=1', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')
    );

    // Set HttpOnly cookie with the token
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 // 30 days
    });
    
    return response;
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    return NextResponse.redirect(new URL('/login?error=server_error', request.url));
  }
}
