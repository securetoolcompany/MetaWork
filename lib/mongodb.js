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
  console.log('--- DEBUG CONNECTION ---');
  console.log('Is MONGO_URL defined?:', !!process.env.MONGO_URL);
  console.log('URI Value:', process.env.MONGO_URL ? 'Exists' : 'MISSING');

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

// NEW: Ensure user collection indexes for uniqueness and performance
export async function ensureUserIndexes() {
  const { db } = await connectToDatabase();
  const users = db.collection('users');

  try {
    // Create unique indexes with sparse option (allows null values)
    await users.createIndex({ email: 1 }, { unique: true, sparse: true });
    await users.createIndex({ username: 1 }, { unique: true });
    await users.createIndex({ walletAddress: 1 }, { unique: true, sparse: true });
    await users.createIndex({ googleId: 1 }, { unique: true, sparse: true });
    
    console.log('✅ User collection indexes ensured');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
  }
}

// NEW: User document structure reference
// This is documentation for developers - MongoDB is schemaless
export const UserSchema = {
  _id: String,                    // Custom ID (e.g., "user_1234567890_abc")
  email: String,                  // Sparse unique - can be null for wallet-only users
  password: String,               // Bcrypt hashed
  username: String,               // REQUIRED unique - Aisle URL slug
  walletAddress: String,          // Sparse unique - can be null for email-only users
  googleId: String,               // Sparse unique - can be null for non-Google auth
  profile: {
    displayName: String,          // User's display name
    bio: String,                  // Aisle bio/description
    avatar: String,               // Profile image URL
    socialLinks: Object           // { twitter, instagram, website, etc. }
  },
  createdAt: Date,
  updatedAt: Date
};
