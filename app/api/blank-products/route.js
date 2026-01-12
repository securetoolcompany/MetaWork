import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// 1. FORCE DYNAMIC: This tells Vercel not to try and build this page at compile time
export const dynamic = 'force-dynamic';

export async function GET() {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db('metawork_db');
    
    // 2. DEFINE COLLECTION INSIDE THE HANDLER: 
    // This ensures it only runs when a user actually calls the API
    const collection = db.collection('blank_product');

    const products = await collection.find({ isActive: true }).toArray();

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  } finally {
    await client.close();
  }
}