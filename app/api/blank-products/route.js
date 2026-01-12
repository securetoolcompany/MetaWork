import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// This prevents Vercel from trying to "pre-build" the database call
export const dynamic = 'force-dynamic';

export async function GET() {
  // Use environment variables for security
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('metawork_db');
    
    // We define 'collection' INSIDE the function so it is always defined when called
    const collection = db.collection('blank_product');

    // Fetch products that are active
    const products = await collection
      .find({ isActive: true })
      .sort({ displayOrder: 1 })
      .toArray();

    return NextResponse.json({ 
      success: true, 
      products 
    });

  } catch (error) {
    console.error('❌ Database API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch catalog from database' },
      { status: 500 }
    );
  } finally {
    // Crucial: Always close the connection to prevent Atlas from hitting its limit
    await client.close();
  }
}