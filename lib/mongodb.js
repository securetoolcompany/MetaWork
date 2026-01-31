import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'metawork_db';
const options = {};

let cachedClient = null;
let cachedDb = null;

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(uri, options);
  await client.connect();
  
  // EXPLICITLY TARGET metawork_db
  const db = client.db(dbName);
  console.log(`✅ Connected to database: ${dbName}`);

  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function getDatabase() {
  const { db } = await connectToDatabase();
  return db;
}

export async function closeDatabase() {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}

// Helper: Normalize MongoDB _id to id for frontend compatibility
export function normalizeId(doc) {
  if (!doc) return doc;
  if (!doc.id && doc._id) {
    doc.id = doc._id.toString();
  }
  // Remove MongoDB _id if we have id to avoid confusion
  if (doc._id) {
    doc._id = doc._id.toString();
  }
  return doc;
}

// Helper: Normalize array of documents
export function normalizeIds(docs) {
  return docs.map(normalizeId);
}
