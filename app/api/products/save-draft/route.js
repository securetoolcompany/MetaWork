import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

async function generatePrintfulMockup(externalProductId, templateId) {
  const { db } = await connectToDatabase();
  const product = await db.collection('products').findOne({ externalProductId });

  const headers = { 'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}` };
  
  if (product?.selectedIPs?.length) {
    product.selectedIPs = product.selectedIPs
      .map((ip) => ({
        ...ip,
        url: ip.url || ip.imageUrl || ip.thumbnailUrl || ip.publicUrl || null,
      }))
      .filter(ip => ip.url)  // Remove null/invalid URLs
      .filter((ip, index, self) => 
        index === self.findIndex(i => i.url === ip.url)
      );  // Deduplicate by URL
  }


  const catalogId = product.baseProduct?.printfulId || product.baseProduct?.catalogProductId;
  
  console.log('🔍 Product baseProduct:', JSON.stringify(product.baseProduct, null, 2));
  console.log('🔍 Using catalogId:', catalogId);
  const debugRes = await fetch(`https://api.printful.com/v2/catalog-products/${catalogId}`, { headers });
  console.log('🔍 Printful product API status:', debugRes.status);
  console.log('🔍 Printful response:', await debugRes.text());

  // 🔍 DEBUG
  console.log('RAW selectedIPs:', JSON.stringify(product.selectedIPs || [], null, 2));
  console.log('🔍 FIRST IP:', JSON.stringify(product.selectedIPs?.[0] || {}, null, 2));
  
  // Handle empty/no design
  let firstDesignUrl = null;
  const designUrls = product.selectedIPs || [];
  console.log('DEBUG designUrls:', !!designUrls, designUrls?.length);
  if (designUrls.length > 0) {
    let ip = designUrls[0];
    if (ip) {
    if (typeof ip === 'object') {
      firstDesignUrl = ip.url || ip.publicUrl || ip.fileUrl || ip.imageUrl;
    } else {
      firstDesignUrl = ip;
    }}
  }
  
  console.log('🎨 Design URL:', firstDesignUrl || 'NONE (blank mockup)');

  const edmLayers = product.selectedIPs?.filter(ip => ip.url === null) || [];
  console.log('EDM layers found:', edmLayers.length);
  const printfulLayerUrl = edmLayers[0]?.imageUrl || firstDesignUrl;
  console.log('✅ Printful layer URL:', printfulLayerUrl || 'none');

  if (!catalogId) throw new Error('No catalog ID found');

  // 1. Product
  const productRes = await fetch(`https://api.printful.com/v2/catalog-products/${catalogId}`, { headers });
  if (!productRes.ok) throw new Error(`Invalid catalogId ${catalogId}`);
  const productResponse = await productRes.json();
  const productInfo = productResponse.data || productResponse.result;


  // 2. Variants - FALLBACK from baseProduct data (v2 API often 404)
  let defaultVariantId;
  try {
    const variantsRes = await fetch(`https://api.printful.com/v2/catalog-products/${catalogId}/catalog-variants`, { headers });
    if (variantsRes.ok) {
      const variantsData = await variantsRes.json();
      const variants = variantsData?.result || variantsData?.data?.result || [];
      if (variants.length) {
        defaultVariantId = variants[0].id;
        console.log(`✅ API variants: using #${defaultVariantId}`);
      }
    } else {
      console.warn(`Variants API failed: ${variantsRes.status}`);
    }
  } catch (e) {
    console.warn('Variants API error:', e.message);
  }

  if (!defaultVariantId) {
    // Fallback to your baseProduct.variants data
    defaultVariantId = product.baseProduct?.variants?.[0]?.variantId;
    console.log(`✅ Fallback variant: #${defaultVariantId}`);
  }

if (!defaultVariantId) throw new Error(`No variants found for ${catalogId}`);


  // 3. Styles - FALLBACK if API empty
  let defaultStyleId;
  try {
    const stylesRes = await fetch(`https://api.printful.com/v2/catalog-products/${catalogId}/mockup-styles`, { headers });
    if (stylesRes.ok) {
      const stylesData = await stylesRes.json();
      const styles = stylesData?.result || stylesData?.data?.result || [];
      if (styles.length) {
        defaultStyleId = templateId || styles.find(s => s.view_name?.toLowerCase().includes('front'))?.id || styles[0].id;
        console.log(`✅ API styles: using #${defaultStyleId}`);
      }
    } else {
      console.warn(`Styles API failed: ${stylesRes.status}`);
    }
  } catch (e) {
    console.warn('Styles API error:', e.message);
  }

  if (!defaultStyleId) {
    // Dynamic: First valid style for this variant/placement
    const validStyles = ['15283', '15284', '15285']; // From Printful error
    defaultStyleId = templateId || validStyles[0];
    console.log(`✅ Dynamic style fallback: #${defaultStyleId}`);
  }


  if (!defaultStyleId) throw new Error(`No styles found for ${catalogId}`);


  // 4. Placement/technique - FIXED for v2 structure
  const frontPlacement = productInfo.placements?.find(p => p.placement === 'default') || productInfo.placements?.[0];
  const technique = productInfo.techniques?.[0]?.key || 'cut-sew';

  if (!frontPlacement || !technique) throw new Error('No placement/technique');

  console.log('📦 Config:', { defaultVariantId, defaultStyleId, placement: frontPlacement.placement, technique });


  // 5. Task ✅ FIXED placements conditional
  const taskRes = await fetch('https://api.printful.com/v2/mockup-tasks', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      store_id: Number(process.env.PRINTFUL_STORE_ID) || 0,
      format: 'png',
      products: [{
        source: 'catalog',
        catalog_product_id: catalogId,
        mockup_style_ids: [defaultStyleId],
        catalog_variant_ids: [defaultVariantId],
        product_options: [{
          name: "stitch_color",
          value: "white"
        }],
        placements: firstDesignUrl ? [{
          placement: frontPlacement.placement,
          technique,
          layers: [{ type: 'file', url: firstDesignUrl }]
        }] : []
      }]
    })
  });

  if (!taskRes.ok) {
    const err = await taskRes.text();
    throw new Error(`Task ${taskRes.status}: ${err}`);
  }
  
  const taskResponse = await taskRes.json();
  const task = taskResponse.result || taskResponse;
  console.log('📋 Task:', task.id);

  // 6. Poll ✅ FIXED headers
  while (true) {
    await new Promise(r => setTimeout(r, 15000));
    const statusRes = await fetch(`https://api.printful.com/v2/mockup-tasks?id=${task.id}`, { 
      headers: headers  // ✅ No Content-Type needed for GET
    });
    if (!statusRes.ok) throw new Error(`Status ${statusRes.status}`);
    const statusResponse = await statusRes.json();
    const status = statusResponse.result || statusResponse;
    
    console.log('⏳', status.status);
    if (status.status === 'completed') return status.mockups[0].url;
    if (status.status === 'failed') throw new Error(`Failed: ${status.error_message || 'Unknown'}`);
  }
}

const ENSURE_SYNC_PATH = '/api/products/ensure-sync';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    // 1) Auth like your other routes
    const authHeader = request.headers.get('authorization');
    const token =
      authHeader?.substring(7) ||
      request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // 2) Body from client
    const body = await request.json();
    const {
      externalProductId,
      printfulTemplateId,
      selectedIPs,
      baseProduct,
      name,
      costAnalysis,
    } = body;

    if (!externalProductId || !baseProduct) {
      return NextResponse.json(
        { error: 'externalProductId and baseProduct are required' },
        { status: 400 }
      );
    }

    // 3) DB connection
    const { db } = await connectToDatabase();
    const products = db.collection('products');

    const now = new Date();

    // 4) Upsert draft for this user
    const result = await products.findOneAndUpdate(
      {
        userId: decoded.userId,
        externalProductId,
      },
      {
        $set: {
          userId: decoded.userId,
          externalProductId,
          printfulTemplateId: printfulTemplateId || null,
          selectedIPs: selectedIPs || [],
          baseProduct,
          name: name || baseProduct?.name || 'Untitled Design',
          costAnalysis: costAnalysis || null,
          status: 'draft',
          printfulSyncProductId: null,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      {
        upsert: true,
        returnDocument: 'after',
      }
    );

    if (printfulTemplateId && selectedIPs?.some(ip => ip?.url || ip?.imageUrl)) {
      try {
        console.log('🔍 Generating mockup...', {
          externalProductId,
          templateId: printfulTemplateId,
          userId: decoded.userId
        });
        const mockupUrl = await generatePrintfulMockup(externalProductId, printfulTemplateId);
        await products.updateOne(
          { externalProductId },
          { $set: { mockupUrl } }
        );
        console.log('✅ Mockup generated:', mockupUrl);
      } catch (e) {
        console.warn('Mockup failed:', e.message);
      }
    } else {
      console.log('⚠️ Skipping mockup – no valid design URL found');
    }

        // Fire-and-forget: trigger sync product + mockup generation
    try {
      const vercelUrl = process.env.VERCEL_URL;
      const publicBaseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      const baseUrl =
        publicBaseUrl ||
        (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000');


      fetch(`${baseUrl}${ENSURE_SYNC_PATH}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Reuse the same auth token so the route can identify the user
          Authorization: authHeader || `Bearer ${token}`,
        },
        body: JSON.stringify({ externalProductId }),
      }).catch((err) => {
        console.error('Failed to trigger ensure-sync:', err);
      });
    } catch (err) {
      console.error('Error scheduling ensure-sync:', err);
    }

    return NextResponse.json(
      {
        success: true,
        draftId: result.value?._id?.toString(),
        externalProductId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('❌ save-draft error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to save draft' },
      { status: 500 }
    );
  }
}
