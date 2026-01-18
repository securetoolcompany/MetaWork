import jwt from 'jsonwebtoken';
import { connectToDatabase } from './mongodb.js';
import { generateSlugFromEmail, generateSlugFromWallet, generateUniqueSlug } from './utils/generateSlug.js';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'metawork-secret-key';
const JWT_EXPIRY = '30d';

export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export async function getUserFromToken(token) {
  const decoded = verifyToken(token);
  if (!decoded || !decoded.userId) {
    return null;
  }
  
  const { db } = await connectToDatabase();
  const user = await db.collection('users').findOne({ _id: decoded.userId });
  return user;
}

export async function createOrUpdateUser(userData) {
  const { db } = await connectToDatabase();
  
  console.log('=== CREATE OR UPDATE USER ===');
  console.log('Input data:', { 
    email: userData.email, 
    googleId: userData.googleId, 
    walletAddress: userData.walletAddress,
    authMethod: userData.authMethod 
  });
  
  // Look for existing user by email, googleId, or wallet
  const existingUser = await db.collection('users').findOne({
    $or: [
      userData.email ? { email: userData.email } : null,
      userData.googleId ? { googleId: userData.googleId } : null,
      userData.walletAddress ? { walletAddress: userData.walletAddress } : null
    ].filter(Boolean)
  });
  
  if (existingUser) {
    console.log('Found existing user:', { 
      _id: existingUser._id, 
      email: existingUser.email,
      authMethod: existingUser.authMethod,
      hasWallet: !!existingUser.walletAddress
    });
    
    // MERGE CASE: Google login into existing wallet account
    if (userData.authMethod === 'google' && existingUser.authMethod === 'wallet') {
      console.log('MERGE: Adding Google OAuth to wallet account');
      
      const updateData = {
        googleId: userData.googleId,
        email: userData.email,
        authMethods: ['wallet', 'google'],
        lastLoginAt: userData.lastLoginAt,
        updatedAt: new Date()
      };
      
      // Optionally add Google profile data if wallet account has none
      if (!existingUser.profile?.avatar && userData.image) {
        updateData['profile.avatar'] = userData.image;
      }
      if (!existingUser.profile?.displayName && userData.name) {
        updateData['profile.displayName'] = userData.name;
      }
      
      await db.collection('users').updateOne(
        { _id: existingUser._id },
        { $set: updateData }
      );
      
      console.log('Merged Google into wallet account');
      
      const mergedUser = await db.collection('users').findOne({ _id: existingUser._id });
      mergedUser.id = mergedUser._id;
      return mergedUser;
    }
    
    // Regular update case
    const updateData = { 
      lastLoginAt: userData.lastLoginAt || new Date(),
      updatedAt: new Date() 
    };
    
    if (userData.googleId && !existingUser.googleId) {
      updateData.googleId = userData.googleId;
    }
    
    if (userData.authMethod && existingUser.authMethod !== userData.authMethod) {
      const authMethods = new Set([existingUser.authMethod, userData.authMethod]);
      updateData.authMethods = Array.from(authMethods);
    }
    
    await db.collection('users').updateOne(
      { _id: existingUser._id },
      { $set: updateData }
    );
    
    console.log('Updated existing user');
    
    const updatedUser = { ...existingUser, ...updateData };
    updatedUser.id = updatedUser._id;
    return updatedUser;
  } else {
    console.log('Creating new user');
    
    let username;
    
    if (userData.walletAddress) {
      username = await generateSlugFromWallet(userData.walletAddress, db);
    } else if (userData.email) {
      username = await generateSlugFromEmail(userData.email, db);
    } else if (userData.name) {
      username = await generateUniqueSlug(userData.name, db);
    } else {
      username = await generateUniqueSlug(`user-${Date.now()}`, db);
    }
    
    const userId = `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    const newUser = {
      _id: userId,
      id: userId,
      username,
      authMethod: userData.authMethod || 'email',
      authMethods: [userData.authMethod || 'email'],
      profile: {
        displayName: userData.name || userData.email?.split('@')[0] || 'User',
        bio: '',
        avatar: userData.image || '',
        socialLinks: {}
      },
      membershipTier: 'free',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    if (userData.email) newUser.email = userData.email;
    if (userData.googleId) newUser.googleId = userData.googleId;
    if (userData.walletAddress) newUser.walletAddress = userData.walletAddress;
    
    await db.collection('users').insertOne(newUser);
    console.log('Created new user:', { id: newUser.id, email: newUser.email });
    
    return newUser;
  }
}

export async function linkWalletToUser(userId, walletAddress) {
  const { db } = await connectToDatabase();
  
  console.log('=== LINKING WALLET ===');
  console.log('User ID:', userId);
  console.log('Wallet:', walletAddress);
  
  const existingWalletUser = await db.collection('users').findOne({ walletAddress });
  if (existingWalletUser && existingWalletUser._id !== userId) {
    console.log('Wallet already linked to:', existingWalletUser._id);
    throw new Error('Wallet is already linked to another account');
  }
  
  await db.collection('users').updateOne(
    { _id: userId },
    { 
      $set: { 
        walletAddress, 
        walletLinkedAt: new Date(),
        updatedAt: new Date() 
      } 
    }
  );
  
  const user = await db.collection('users').findOne({ _id: userId });
  user.id = user._id;
  return user;
}

export async function unlinkWalletFromUser(userId) {
  const { db } = await connectToDatabase();
  
  await db.collection('users').updateOne(
    { _id: userId },
    { 
      $unset: { walletAddress: '', walletLinkedAt: '' },
      $set: { updatedAt: new Date() }
    }
  );
  
  const user = await db.collection('users').findOne({ _id: userId });
  user.id = user._id;
  return user;
}
