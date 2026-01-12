import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// 1. FORCE NO CACHING AT THE VERCEL LEVEL
export const dynamic = 'force-dynamic';
export const revalidate = 0; 

export async function GET() {
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('metawork_db');
    const collection = db.collection('blank_product');

    // 2. ADD A TIMESTAMP TO THE QUERY (Bypasses some Mongo-level caches)
    const products = await collection.find({ isActive: true }).toArray();

    // 3. SET EXPLICIT HEADERS TO KILL BROWSER CACHE
    return NextResponse.json(
      { success: true, products },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}