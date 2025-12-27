import jwt from 'jsonwebtoken';
import { connectToDatabase } from './mongodb';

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
  const user = await db.collection('users').findOne({ id: decoded.userId });
  return user;
}

export async function createOrUpdateUser(userData) {
  const { db } = await connectToDatabase();
  
  const existingUser = await db.collection('users').findOne({
    $or: [
      { email: userData.email },
      { walletAddress: userData.walletAddress }
    ].filter(Boolean)
  });
  
  if (existingUser) {
    // Update existing user
    const updateData = { ...userData, updatedAt: new Date() };
    await db.collection('users').updateOne(
      { id: existingUser.id },
      { $set: updateData }
    );
    return { ...existingUser, ...updateData };
  } else {
    // Create new user
    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      ...userData,
      membershipTier: 'free',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await db.collection('users').insertOne(newUser);
    return newUser;
  }
}

export async function linkWalletToUser(userId, walletAddress) {
  const { db } = await connectToDatabase();
  
  // Check if wallet is already linked to another user
  const existingWalletUser = await db.collection('users').findOne({ walletAddress });
  if (existingWalletUser && existingWalletUser.id !== userId) {
    throw new Error('Wallet is already linked to another account');
  }
  
  await db.collection('users').updateOne(
    { id: userId },
    { 
      $set: { 
        walletAddress, 
        walletLinkedAt: new Date(),
        updatedAt: new Date() 
      } 
    }
  );
  
  return await db.collection('users').findOne({ id: userId });
}

export async function unlinkWalletFromUser(userId) {
  const { db } = await connectToDatabase();
  
  await db.collection('users').updateOne(
    { id: userId },
    { 
      $unset: { walletAddress: '', walletLinkedAt: '' },
      $set: { updatedAt: new Date() }
    }
  );
  
  return await db.collection('users').findOne({ id: userId });
}
