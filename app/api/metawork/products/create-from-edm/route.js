import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req) {
  try {
    const db = await getDatabase();
    const body = await req.json();

    const {
      productId,          // DB _id (null for new products)
      externalProductId,  // The UUID 8eaa... from Printful
      title,
      description,
      thumbnail_url,
      printfulTemplateId,
      variants,
      is_ignored = false
    } = body;

    // --- BRANCH 1: UPDATE ---
    if (productId && productId !== 'null' && productId !== '') {
      let queryId;
      try {
        queryId = new ObjectId(productId);
      } catch (e) {
        return NextResponse.json({ error: 'Invalid ID format' }, { status: 400 });
      }

      const updateData = {
        updatedAt: new Date(),
        title,
        description,
        image: thumbnail_url,
        variants
      };

      const result = await db.collection("products").findOneAndUpdate(
        { _id: queryId },
        { $set: updateData },
        { returnDocument: 'after' }
      );

      return NextResponse.json({ success: true, action: 'update', product: result });
    } 
    
    // --- BRANCH 2: CREATE ---
    else {
      const newProduct = {
        title: title || 'Untitled Product',
        description: description || '',
        image: thumbnail_url || '',
        externalProductId, 
        printfulTemplateId: printfulTemplateId || null,
        variants: variants || [],
        isIgnored: is_ignored,
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await db.collection("products").insertOne(newProduct);

      return NextResponse.json({ 
        success: true, 
        action: 'create',
        product: { ...newProduct, _id: result.insertedId } 
      });
    }

  } catch (error) {
    console.error('[API Error]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}