import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper for consistent error responses
const errorResponse = (message, status = 500) => {
  return NextResponse.json({ error: message }, { status });
};

export async function POST(req) {
  try {
    const body = await req.json();
    console.log('[API] create-from-edm received:', { 
      productId: body.productId, 
      externalProductId: body.externalProductId, 
      title: body.title 
    });

    const {
      productId,          // Internal DB ID (null/undefined for new products)
      externalProductId,  // UUID used for Printful EDM session
      title,
      description,
      thumbnail_url,
      printfulTemplateId, // ID from the Printful template (if applicable)
      variants,           // Array of variant data from the editor
      is_ignored = false
    } = body;

    // =================================================================
    // BRANCH 1: UPDATE EXISTING PRODUCT
    // Triggered ONLY if we have a valid internal DB ID (productId)
    // =================================================================
    if (productId) {
      console.log(`[Backend] Updating existing product: ${productId}`);

      // 1. Verify product exists in our DB first
      const existingProduct = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!existingProduct) {
        console.error(`[Backend] Product ${productId} not found in DB.`);
        return errorResponse('Product not found', 404);
      }

      // 2. Update logic (Optional: Call Printful API here if you need to sync changes back to Printful)
      // For now, we update our local record with the latest metadata.
      const updatedProduct = await prisma.product.update({
        where: { id: productId },
        data: {
          title: title || existingProduct.title,
          description: description || existingProduct.description,
          image: thumbnail_url || existingProduct.image,
          // Update other fields as necessary
        },
      });

      return NextResponse.json({ 
        success: true, 
        action: 'update',
        product: updatedProduct 
      });
    }

    // =================================================================
    // BRANCH 2: CREATE NEW PRODUCT
    // Triggered if productId is null/missing (Fresh from EDM)
    // =================================================================
    else {
      console.log(`[Backend] Creating NEW product from external ID: ${externalProductId}`);

      // 1. (Optional) Check if a product with this externalProductId already exists 
      // to prevent duplicates if the user mashes the save button.
      if (externalProductId) {
        const dupeCheck = await prisma.product.findFirst({
          where: { externalProductId: externalProductId } // Ensure this column exists in schema
        });
        
        if (dupeCheck) {
          console.log(`[Backend] Product with external ID ${externalProductId} already exists. Returning it.`);
          return NextResponse.json({ 
            success: true, 
            action: 'found_existing',
            product: dupeCheck 
          });
        }
      }

      // 2. Prepare data for Printful API (Creation)
      // Note: In a real "create-from-edm" flow, you might make a POST to 
      // https://api.printful.com/store/products here to formalize the sync product.
      
      const printfulPayload = {
        sync_product: {
          name: title,
          thumbnail: thumbnail_url,
          external_id: externalProductId // Linking Printful product to our temp UUID
        },
        sync_variants: variants || [] // Assuming frontend passes formatted variants
      };

      // Example Printful Call (Uncomment if your flow requires backend creation on Printful)
      /*
      const pfRes = await fetch('https://api.printful.com/store/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PRINTFUL_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(printfulPayload)
      });
      
      if (!pfRes.ok) {
        const pfErr = await pfRes.json();
        throw new Error(`Printful API Error: ${JSON.stringify(pfErr)}`);
      }
      const pfData = await pfRes.json();
      */

      // 3. Create Local DB Record
      // We map the externalProductId (UUID) to our schema so we can track it later
      const newProduct = await prisma.product.create({
        data: {
          title: title || 'Untitled Product',
          description: description || '',
          image: thumbnail_url || '',
          externalProductId: externalProductId, // Storing the UUID
          // printfulId: pfData.result.id, // If you enabled the API call above
          printfulTemplateId: printfulTemplateId || null,
          isIgnored: is_ignored,
          status: 'draft', // or 'active'
        },
      });

      return NextResponse.json({ 
        success: true, 
        action: 'create',
        product: newProduct 
      });
    }

  } catch (error) {
    console.error('[Backend] Create-from-EDM Error:', error);
    return errorResponse(error.message || 'Internal Server Error');
  }
}
