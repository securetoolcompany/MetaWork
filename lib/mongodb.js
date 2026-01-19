// lib/mongodb.js
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'metawork_db';
const options = {};

if (!uri) {
  throw new Error('MONGO_URL env var is not set');
}

let cachedClient = null;
let cachedDb = null;

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(uri, options);
  await client.connect();
  const db = client.db(dbName);

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function getDatabase() {
  const { db } = await connectToDatabase();
  return db;
}

/**
 * Ensures user collection indexes for uniqueness and performance.
 * Updated to support multi-chain wallet arrays and prioritized merging.
 */
export async function ensureUserIndexes() {
  const { db } = await connectToDatabase();
  const users = db.collection('users');

  try {
    // Drop existing problematic indexes first to re-create them with sparse
    try {
      await users.dropIndex("walletAddress_1");
      await users.createIndex({ walletAddress: 1 }, { unique: true, sparse: true });
    } catch (e) { /* Index might not exist yet */ }

    // Ensure all other unique but optional fields are sparse
    await users.createIndex({ email: 1 }, { unique: true, sparse: true });
    await users.createIndex({ googleId: 1 }, { unique: true, sparse: true });
    
    // Multi-chain array index should also be sparse
    await users.createIndex({ "wallets.address": 1 }, { unique: true, sparse: true });

    await users.createIndex({ username: 1 }, { unique: true });
    
    console.log('✅ User collection indexes corrected with sparse flags');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
  }
}

/**
 * User document structure reference (Updated for Multi-chain)
 * MongoDB is schemaless, but this serves as our documentation of truth.
 */
export const UserSchema = {
  _id: String,                  // Custom ID (e.g., "user_1768691166856_jwfr0v")
  id: String,                   // Mirror of _id for frontend compatibility
  email: String,                // Sparse unique
  username: String,             // Required unique - Aisle URL slug
  googleId: String,             // Sparse unique
  
  // Legacy support for primary wallet
  walletAddress: String,        
  
  // MULTI-CHAIN GROUNDWORK
  wallets: [                    // Array of wallet objects
    {
      address: String,          // The public key/address
      chain: String,            // e.g., "algorand", "ethereum"
      linkedAt: Date            // When this specific wallet was added
    }
  ],
  
  authMethods: Array,           // e.g., ["google", "wallet"]
  
  profile: {
    displayName: String,
    bio: String,
    avatar: String,
    socialLinks: Object         // { twitter, instagram, website, etc. }
  },
  
  membershipTier: String,       // "free", "pro", etc.
  createdAt: Date,
  updatedAt: Date,
  lastLoginAt: Date
};