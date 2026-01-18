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
  
  const existingUser = await db.collection('users').findOne({
    $or: [
      userData.email ? { email: userData.email } : null,
      userData.googleId ? { googleId: userData.googleId } : null,
      userData.walletAddress ? { walletAddress: userData.walletAddress } : null
    ].filter(Boolean)
  });
  
  if (existingUser) {
    // Update existing user (but preserve username and profile)
    const updateData = { 
      ...userData, 
      updatedAt: new Date() 
    };
    
    // Don't overwrite existing profile fields
    delete updateData.name;
    delete updateData.image;
    
    await db.collection('users').updateOne(
      { _id: existingUser._id },
      { $set: updateData }
    );
    
    // Return normalized user object with both _id and id
    const updatedUser = { ...existingUser, ...updateData };
    updatedUser.id = updatedUser._id; // CRITICAL: Add id field for compatibility
    return updatedUser;
  } else {
    // Create new user with slug generation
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
      id: userId, // CRITICAL: Add id field that matches _id
      username,
      authMethod: userData.authMethod || 'email',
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
    
    // Only add fields if they exist (don't add null values)
    if (userData.email) newUser.email = userData.email;
    if (userData.googleId) newUser.googleId = userData.googleId;
    if (userData.walletAddress) newUser.walletAddress = userData.walletAddress;
    
    await db.collection('users').insertOne(newUser);
    return newUser;
  }
}

export async function linkWalletToUser(userId, walletAddress) {
  const { db } = await connectToDatabase();
  
  // Check if wallet is already linked to another user
  const existingWalletUser = await db.collection('users').findOne({ walletAddress });
  if (existingWalletUser && existingWalletUser._id !== userId) {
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
  
  return await db.collection('users').findOne({ _id: userId });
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
  
  return await db.collection('users').findOne({ _id: userId });
}
