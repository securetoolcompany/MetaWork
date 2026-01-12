import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("❌ MONGODB_URI is missing from environment variables");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('metawork_db');
    const collection = db.collection('blank_product');

    const products = await collection.find({ isActive: true }).toArray();

    return NextResponse.json({ success: true, products });
  } catch (error) {
    // This will print the specific Mongo error to your Vercel Function Logs
    console.error("❌ Database Connection Error:", error.message);
    return NextResponse.json({ 
      error: "Database authentication failed", 
      details: error.message 
    }, { status: 500 });
  } finally {
    await client.close();
  }
}