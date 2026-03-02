// lib/printful-sync-product.js

const PRINTFUL_API_KEY = process.env.PRINTFUL_API_KEY;
const PRINTFUL_STORE_ID = process.env.PRINTFUL_STORE_ID;

async function callPrintful(endpoint, options = {}) {
  if (!PRINTFUL_API_KEY) {
    throw new Error('Missing PRINTFUL_API_KEY');
  }

  const url = `https://api.printful.com${endpoint}`;
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${PRINTFUL_API_KEY}`,
      'Content-Type': 'application/json',
      'X-PF-Store-Id': PRINTFUL_STORE_ID,
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('[Printful API error]', res.status, text);
    throw new Error(`Printful API error ${res.status}`);
  }

  return res.json();
}

/**
 * Ensure there is a Printful sync product for this MetaWork product,
 * based on its EDM template.
 *
 * For EDM, the documented flow is:
 *   POST /products (Sync Products API) with edm_template_id + external_product_id.
 * Then you can GET /products/{id} to read mockups/previews.
 *
 * @param {object} productDoc - Mongo product document
 * @returns {Promise<{ printfulSyncProductId: string | null, mockupUrl: string | null }>}
 */
export async function ensurePrintfulSyncProduct(productDoc) {
  if (!PRINTFUL_API_KEY || !PRINTFUL_STORE_ID) {
    console.error('[printful-sync-product] Missing API key or store ID env vars');
    return { printfulSyncProductId: null, mockupUrl: null };
  }

  if (!productDoc?.printfulTemplateId) {
    console.error('[printful-sync-product] No printfulTemplateId on product');
    return { printfulSyncProductId: null, mockupUrl: null };
  }

  const externalProductId = productDoc.externalProductId?.toString();
  const productName =
    productDoc.name ||
    productDoc.baseProduct?.name ||
    'MetaWork Product';

  const catalogProductId =
    productDoc.baseProduct?.catalogProductId ||
    productDoc.baseProduct?.id;

  const variantIds =
    productDoc.baseProduct?.variants
      ?.map(v => v.variantId || v.id)
      .filter(Boolean) || [];

  let syncProductId = productDoc.printfulSyncProductId || null;

  // 1) If we already have a sync product ID, try to fetch it and its mockups.
  if (syncProductId) {
    try {
      const data = await callPrintful(`/products/${syncProductId}`);
      const mockupUrl =
        data?.result?.sync_product?.thumbnail ||
        data?.result?.sync_product?.preview_image ||
        null;

      return {
        printfulSyncProductId: syncProductId.toString(),
        mockupUrl: mockupUrl || null,
      };
    } catch (err) {
      console.error(
        '[printful-sync-product] Failed to fetch existing sync product, will try to recreate:',
        err.message
      );
    }
  }

  const newSyncProductId = null;

  // 3) Fetch the created sync product to read a preview/mockup URL.
  // This will only run if we ever set newSyncProductId to something real later.
  let mockupUrl = null;
  if (newSyncProductId) {
    try {
      const info = await callPrintful(`/products/${newSyncProductId}`);
      mockupUrl =
        info?.result?.sync_product?.thumbnail ||
        info?.result?.sync_product?.preview_image ||
        null;
    } catch (err) {
      console.error(
        '[printful-sync-product] Failed to fetch mockup for new sync product:',
        err.message
      );
    }
  }

  // 4) Generate mockup from template
  let generatedMockupUrl = mockupUrl;

  if (!generatedMockupUrl && catalogProductId && variantIds.length > 0) {
    try {
      generatedMockupUrl = await generateMockupFromTemplate({
        catalogProductId,
        templateId: productDoc.printfulTemplateId,
        variantIds,
      });
    } catch (err) {
      console.error(
        '[printful-sync-product] Mockup generation failed:',
        err.message
      );
    }
  }

  return {
    printfulSyncProductId: newSyncProductId,
    mockupUrl: generatedMockupUrl || mockupUrl || null,
  };
}

async function generateMockupFromTemplate({ catalogProductId, templateId, variantIds }) {
  const create = await callPrintful(`/mockup-generator/create-task/${catalogProductId}`, {
    method: 'POST',
    body: {
      variant_ids: variantIds,
      format: 'png',
      product_template_id: templateId,
    },
  });

  const taskKey = create.result.task_key;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  // First check should not be sooner than ~10s per Printful docs
  await delay(10000);

  while (true) {
    const task = await callPrintful(`/mockup-generator/task?task_key=${taskKey}`, {
      method: 'GET',
    });

    const status = task.result.status;

    if (status === 'completed' && task.result.mockups?.length) {
      const firstMockup = task.result.mockups[0];
      return firstMockup.mockup_url || null;
    }

    if (status === 'failed') {
      console.warn('[mockup-generator] Task failed', task.result);
      return null;
    }

    // still pending -> wait X seconds and try again
    await delay(15000); // X = 15000 ms (15 seconds)
  }
}