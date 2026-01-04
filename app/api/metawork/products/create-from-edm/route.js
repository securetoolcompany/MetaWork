import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req) {
  try {
    const db = await getDatabase();
    const body = await req.json();

    const { productId, externalProductId, title, thumbnail_url } = body;

    // 1. VALIDATE: If we have an ID, try to update
    if (productId && productId !== 'null' && productId !== '') {
      let queryId;
      try {
        queryId = new ObjectId(productId);
      } catch (e) {
        // If the ID is malformed (like a UUID instead of MongoID), 
        // we should probably treat it as a CREATE instead of crashing.
        return handleCreate(db, body);
      }

      const result = await db.collection("products").findOneAndUpdate(
        { _id: queryId },
        { $set: { title, image: thumbnail_url, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );

      // If no product was found with that ID, don't return nothing.
      if (!result) {
        return handleCreate(db, body); // Fallback to create if update fails
      }

      return NextResponse.json({ success: true, action: 'update', product: result });
    } 
    
    // 2. DEFAULT: Create a new product
    return handleCreate(db, body);

  } catch (error) {
    console.error('CRITICAL SAVE ERROR:', error);
    // ALWAYS return a JSON object, even on error
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Helper to keep the code clean
async function handleCreate(db, data) {
  const newProduct = {
    title: data.title || 'Untitled Product',
    externalProductId: data.externalProductId,
    image: data.thumbnail_url,
    createdAt: new Date(),
    status: 'draft'
  };

  const result = await db.collection("products").insertOne(newProduct);
  return NextResponse.json({ 
    success: true, 
    action: 'create', 
    product: { ...newProduct, _id: result.insertedId } 
  });
}