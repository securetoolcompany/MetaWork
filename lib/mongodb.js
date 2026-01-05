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
