import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// FORCE NEXT.JS TO TREAT THIS AS DYNAMIC
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    console.log("[API] POST Request received at create-from-edm");
    const { db } = await connectToDatabase();
    
    // Check if body exists
    const body = await req.json();
    if (!body) {
      return NextResponse.json({ error: "Missing request body" }, { status: 400 });
    }

    const { productId, externalProductId, title, thumbnail_url } = body;

    // --- BRANCH 1: UPDATE ---
    if (productId && productId !== 'null' && productId !== '') {
      console.log(`[API] Attempting Update for ID: ${productId}`);
      let queryId;
      try {
        queryId = new ObjectId(productId);
      } catch (e) {
        // If the ID is a UUID (8eaa...) instead of a MongoID, fall back to Create
        return await handleCreate(db, body);
      }

      const result = await db.collection("products").findOneAndUpdate(
        { _id: queryId },
        { $set: { title, image: thumbnail_url, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );

      if (!result) {
        console.log("[API] Product not found for update, falling back to create.");
        return await handleCreate(db, body);
      }

      return NextResponse.json({ success: true, action: 'update', product: result });
    } 

    // --- BRANCH 2: CREATE ---
    return await handleCreate(db, body);

  } catch (error) {
    console.error('[API CRITICAL ERROR]:', error);
    return NextResponse.json(
      { success: false, error: error.message }, 
      { status: 500 }
    );
  }
}

async function handleCreate(db, data) {
  console.log("[API] Handling Create for externalProductId:", data.externalProductId);
  const newProduct = {
    title: data.title || 'Untitled Product',
    externalProductId: data.externalProductId,
    image: data.thumbnail_url || data.mockupUrl || data.image || null,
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

// Optional: Add a GET handler to prevent 405 if you accidentally hit this in a browser
export async function GET() {
  return NextResponse.json({ message: "This endpoint only accepts POST requests" }, { status: 405 });
}